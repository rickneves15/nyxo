import type { FastifyReply, FastifyRequest } from 'fastify';

const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME ?? 'refresh_token';
const REFRESH_COOKIE_PATH = '/v1/auth';

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

const cookieOptions = {
  httpOnly: true,
  secure: isProduction(),
  sameSite: 'lax' as const,
  path: REFRESH_COOKIE_PATH,
};

interface ReplyWithCookies extends FastifyReply {
  setCookie(name: string, value: string, options: typeof cookieOptions & { maxAge?: number }): this;
  clearCookie(name: string, options: { path: string }): this;
}

interface RequestWithCookies extends FastifyRequest {
  cookies: { [key: string]: string | undefined };
}

/**
 * Sets the refresh token cookie on the response.
 * HttpOnly, Secure (in production), SameSite=Lax, Path=/v1/auth
 */
export function setRefreshCookie(res: FastifyReply, token: string, maxAge: number): void {
  (res as ReplyWithCookies).setCookie(REFRESH_COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  });
}

/**
 * Clears the refresh token cookie.
 */
export function clearRefreshCookie(res: FastifyReply): void {
  (res as ReplyWithCookies).clearCookie(REFRESH_COOKIE_NAME, {
    path: REFRESH_COOKIE_PATH,
  });
}

/**
 * Gets the refresh token from the request cookies.
 */
export function getRefreshCookie(req: FastifyRequest): string | undefined {
  return (req as RequestWithCookies).cookies?.[REFRESH_COOKIE_NAME];
}
