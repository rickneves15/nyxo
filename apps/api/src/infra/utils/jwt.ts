import jwt, { type Secret, type SignOptions, type VerifyOptions } from 'jsonwebtoken';

interface AccessTokenPayload {
  sub: string;
  email: string;
  userType: string;
  sessionId: string;
  iat?: number;
  exp?: number;
  aud?: string | string[];
  iss?: string;
}

interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
  iat?: number;
  exp?: number;
  aud?: string | string[];
  iss?: string;
}

function getAccessSecret(): Secret {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_ACCESS_SECRET must be at least 32 characters');
  }
  return secret;
}

function getRefreshSecret(): Secret {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_REFRESH_SECRET must be at least 32 characters');
  }
  return secret;
}

function getAccessTokenTtl(): string {
  return process.env.ACCESS_TOKEN_TTL ?? '15m';
}

function getRefreshTokenTtl(): string {
  return process.env.REFRESH_TOKEN_TTL ?? '7d';
}

function getJwtAudience(): string | undefined {
  return process.env.JWT_AUDIENCE ?? undefined;
}

function getJwtIssuer(): string | undefined {
  return process.env.JWT_ISSUER ?? undefined;
}

const baseVerifyOptions: VerifyOptions = {
  algorithms: ['HS256'],
  audience: getJwtAudience(),
  issuer: getJwtIssuer(),
};

function buildVerifyOptions(override?: Partial<VerifyOptions>): VerifyOptions {
  return { ...baseVerifyOptions, ...override };
}

/**
 * Signs an access token (HS256, 15 minutes default).
 */
export function signAccessToken(payload: Omit<AccessTokenPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, getAccessSecret(), {
    algorithm: 'HS256',
    expiresIn: getAccessTokenTtl(),
    audience: getJwtAudience(),
    issuer: getJwtIssuer(),
  } as SignOptions);
}

/**
 * Signs a refresh token (HS256, 7 days default).
 */
export function signRefreshToken(payload: Omit<RefreshTokenPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, getRefreshSecret(), {
    algorithm: 'HS256',
    expiresIn: getRefreshTokenTtl(),
    audience: getJwtAudience(),
    issuer: getJwtIssuer(),
  } as SignOptions);
}

/**
 * Verifies an access token and returns the payload.
 * Throws if token is invalid or expired.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, getAccessSecret(), buildVerifyOptions()) as AccessTokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Access token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid access token');
    }
    throw error;
  }
}

/**
 * Verifies a refresh token and returns the payload.
 * Throws if token is invalid or expired.
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    return jwt.verify(token, getRefreshSecret(), buildVerifyOptions()) as RefreshTokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Refresh token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid refresh token');
    }
    throw error;
  }
}
