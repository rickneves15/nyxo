import { z } from 'zod';

// Match the API's Email value object without making the HTTP contract depend on the API.
const emailPattern =
  /^(?:[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+|"(?:[^"\\]|\\.)*")@(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\])$/;

export const loginRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .check(z.email({ pattern: emailPattern }))
    .max(320),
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

export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type RefreshResponse = z.infer<typeof refreshResponseSchema>;
export type UserPublic = z.infer<typeof userPublicSchema>;
