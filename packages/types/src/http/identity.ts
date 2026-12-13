import { z } from 'zod';

// Allow the same address syntax as Email, including whitespace that login trims before lookup.
const emailPattern =
  /^\s*(?:[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+|"(?:[^"\\]|\\.)*")@(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\])\s*$/;

export const loginRequestSchema = z.object({
  email: z.string().max(320).regex(emailPattern).trim(),
  password: z.string().min(1),
});

export const userPublicSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  userType: z.enum(['reader', 'scanlator', 'community_moderator', 'platform_admin']),
});

export const refreshResponseSchema = z.object({
  accessToken: z.string(),
});

export const loginResponseSchema = refreshResponseSchema.extend({
  user: userPublicSchema,
});

const authErrorFields = { error: z.string(), message: z.string() };

export const authBadRequestResponseSchema = z.object({
  statusCode: z.literal(400),
  ...authErrorFields,
});

export const authUnauthorizedResponseSchema = z.object({
  statusCode: z.literal(401),
  ...authErrorFields,
});

export type AuthBadRequestResponse = z.infer<typeof authBadRequestResponseSchema>;
export type AuthUnauthorizedResponse = z.infer<typeof authUnauthorizedResponseSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type RefreshResponse = z.infer<typeof refreshResponseSchema>;
export type UserPublic = z.infer<typeof userPublicSchema>;
