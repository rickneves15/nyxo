import 'fastify'
import '@fastify/cookie'
import type { CookieSerializeOptions } from '@fastify/cookie'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { readServerEnv } from '@/infra/env/env'
import { AUTH_PATH } from '@/infra/http/routes'

export const { REFRESH_COOKIE_NAME } = readServerEnv()

const cookieOptions: CookieSerializeOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: AUTH_PATH,
}

/**
 * Sets the refresh token cookie on the response.
 * HttpOnly, Secure, SameSite=Lax, scoped to the auth routes.
 */
export function setRefreshCookie(res: FastifyReply, token: string, expiresAt: Date): void {
  const maxAge = Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 1000))
  res.setCookie(REFRESH_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  })
}

/**
 * Clears the refresh token cookie.
 */
export function clearRefreshCookie(res: FastifyReply): void {
  res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions)
}

/**
 * Gets the refresh token from the request cookies.
 */
export function getRefreshCookie(req: FastifyRequest): string | undefined {
  return req.cookies?.[REFRESH_COOKIE_NAME]
}
