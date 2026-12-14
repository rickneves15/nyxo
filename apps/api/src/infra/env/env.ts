import ms from 'ms'
import { z } from 'zod'
import { AUTH_PATH } from '@/infra/http/routes'

const portError = 'PORT must be an integer from 0 to 65535'
const serverEnvSchema = z.object({
  API_HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z
    .string()
    .regex(/^\d+$/, portError)
    .transform(Number)
    .pipe(z.int({ error: portError }).min(0, portError).max(65535, portError))
    .prefault('8888'),
  APP_URL: z
    .string()
    .transform((value, ctx) => {
      const url = URL.parse(value)
      if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
        ctx.addIssue({
          code: 'custom',
          message: 'APP_URL must be an HTTP or HTTPS URL without credentials',
        })
        return z.NEVER
      }
      return url
    })
    .prefault('http://localhost:3000'),
  REFRESH_COOKIE_NAME: z
    .string()
    .regex(/^[!#$%&'*+.^_`|~\w-]+$/, 'REFRESH_COOKIE_NAME must be a valid cookie name')
    .refine(
      (name) => !name.toLowerCase().startsWith('__host-'),
      `REFRESH_COOKIE_NAME cannot use __Host- because the refresh cookie is scoped to ${AUTH_PATH}`
    )
    .default('refresh_token'),
})

function isPostgresUrl(value: string): boolean {
  const url = URL.parse(value)
  if (!url || !/^postgres(?:ql)?:\/\//i.test(value)) {
    return false
  }
  try {
    // The driver decodes connection parameters, while URL.parse accepts invalid escapes.
    decodeURI(value)
  } catch {
    return false
  }
  const ports = url.searchParams.getAll('port')
  if (url.port) {
    ports.push(url.port)
  }
  return ports.every((port) => /^\d+$/.test(port) && Number(port) >= 1 && Number(port) <= 65535)
}

const databaseEnvSchema = z.object({
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL is not set' })
    .refine(isPostgresUrl, 'DATABASE_URL must be a valid PostgreSQL connection URL'),
  NODE_ENV: z.string().optional(),
})

function tokenTtl(name: 'ACCESS_TOKEN_TTL' | 'REFRESH_TOKEN_TTL', fallback: string) {
  return z
    .string()
    .default(fallback)
    .transform((value, ctx) => {
      const duration = value ? ms(value as ms.StringValue) : undefined
      if (!duration || !Number.isSafeInteger(duration) || duration < 1000) {
        ctx.addIssue({
          code: 'custom',
          message: `${name} must be a duration of at least one second`,
        })
        return z.NEVER
      }
      return duration
    })
}

const authEnvSchema = z
  .object({
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters')
      .optional(),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters')
      .optional(),
    JWT_AUDIENCE: z.string().optional(),
    JWT_ISSUER: z.string().optional(),
    ACCESS_TOKEN_TTL: tokenTtl('ACCESS_TOKEN_TTL', '15m'),
    REFRESH_TOKEN_TTL: tokenTtl('REFRESH_TOKEN_TTL', '7d'),
  })
  .refine(
    ({ JWT_ACCESS_SECRET, JWT_REFRESH_SECRET }) =>
      JWT_ACCESS_SECRET === undefined || JWT_ACCESS_SECRET !== JWT_REFRESH_SECRET,
    {
      path: ['JWT_REFRESH_SECRET'],
      message: 'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different',
    }
  )

const assetStorageEnvSchema = z.object({
  ASSET_BUCKET: z.string().min(3).max(63),
  ASSET_S3_ENDPOINT: z.url({ protocol: /^https?$/ }).optional(),
  ASSET_S3_PUBLIC_ENDPOINT: z.url({ protocol: /^https?$/ }).optional(),
  AWS_REGION: z.string().min(1).default('us-east-1'),
})

export function readServerEnv() {
  return serverEnvSchema.parse({
    ...process.env,
    PORT: process.env.PORT || process.env.API_PORT || undefined,
  })
}

export function readDatabaseEnv(fallbackUrl?: string) {
  return databaseEnvSchema.parse({
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || fallbackUrl,
  })
}

export function readAuthEnv() {
  return authEnvSchema.parse(process.env)
}

export function readAssetStorageEnv() {
  return assetStorageEnvSchema.parse(process.env)
}
