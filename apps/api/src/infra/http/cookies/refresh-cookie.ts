import type { CookieSerializeOptions } from '@fastify/cookie';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { readServerEnv } from '../../env/env';

export const { REFRESH_COOKIE_NAME } = readServerEnv();
const REFRESH_COOKIE_PATH = '/v1/auth';

const cookieOptions: CookieSerializeOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: REFRESH_COOKIE_PATH,
};

/**
 * Sets the refresh token cookie on the response.
 * HttpOnly, Secure, SameSite=Lax, Path=/v1/auth
 */
export function setRefreshCookie(res: FastifyReply, token: string, expiresAt: Date): void {
  const maxAge = Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 1000));
  res.setCookie(REFRESH_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  });
}

/**
 * Clears the refresh token cookie.
 */
export function clearRefreshCookie(res: FastifyReply): void {
  res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions);
}

/**
 * Gets the refresh token from the request cookies.
 */
export function getRefreshCookie(req: FastifyRequest): string | undefined {
  return req.cookies?.[REFRESH_COOKIE_NAME];
}
