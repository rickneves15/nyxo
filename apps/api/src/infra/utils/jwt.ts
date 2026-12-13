import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import type { IssueTokenPair } from '@/domains/identity/application/services/session-issuer';
import { UserType } from '@/domains/identity/enterprise/entities/user.entity';
import { TokenPair } from '@/domains/identity/enterprise/value-objects/token-pair.vo';

type TokenUse = 'access' | 'refresh';

interface RefreshClaims {
  sub: string;
  sessionId: string;
}

interface AccessClaims extends RefreshClaims {
  email: string;
  userType: UserType;
}

type RefreshTokenPayload = JwtPayload & RefreshClaims & { iat: number; exp: number };
type AccessTokenPayload = RefreshTokenPayload & AccessClaims;
type TokenTtl = NonNullable<SignOptions['expiresIn']>;

function tokenSecret(use: TokenUse): string {
  const { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } = process.env;
  const isAccess = use === 'access';
  const secret = isAccess ? JWT_ACCESS_SECRET : JWT_REFRESH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      `${isAccess ? 'JWT_ACCESS_SECRET' : 'JWT_REFRESH_SECRET'} must be at least 32 characters`
    );
  }
  if (JWT_ACCESS_SECRET === JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different');
  }
  return secret;
}

function audienceAndIssuer() {
  const { JWT_AUDIENCE, JWT_ISSUER } = process.env;
  return {
    ...(JWT_AUDIENCE ? { audience: JWT_AUDIENCE } : {}),
    ...(JWT_ISSUER ? { issuer: JWT_ISSUER } : {}),
  };
}

function issueAccessToken(claims: AccessClaims) {
  const payload: JwtPayload = { ...claims, tokenUse: 'access' };
  const token = jwt.sign(payload, tokenSecret('access'), {
    ...audienceAndIssuer(),
    algorithm: 'HS256',
    expiresIn: (process.env.ACCESS_TOKEN_TTL ?? '15m') as TokenTtl,
    mutatePayload: true,
  });
  const { iat, exp } = payload;
  if (iat === undefined || exp === undefined || exp <= iat) {
    throw new Error('ACCESS_TOKEN_TTL must be at least one second');
  }
  return { token, expiresIn: exp - iat };
}

export function signAccessToken(claims: AccessClaims): string {
  return issueAccessToken(claims).token;
}

export function getRefreshTokenTtl(): string {
  return process.env.REFRESH_TOKEN_TTL ?? '7d';
}

export function signRefreshToken(claims: RefreshClaims, expiresAt?: Date): string {
  const payload: JwtPayload = { ...claims, tokenUse: 'refresh' };
  const options: SignOptions = { ...audienceAndIssuer(), algorithm: 'HS256' };

  if (expiresAt) {
    payload.exp = Math.floor(expiresAt.getTime() / 1000);
    if (!Number.isSafeInteger(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new Error('Refresh token expiration must be in the future');
    }
  } else {
    options.expiresIn = getRefreshTokenTtl() as TokenTtl;
  }

  return jwt.sign(payload, tokenSecret('refresh'), options);
}

export const issueTokenPair: IssueTokenPair = ({
  sub,
  email,
  userType,
  sessionId,
  refreshExpiresAt,
}) => {
  const claims = { sub, sessionId: sessionId.value };
  const { token, expiresIn } = issueAccessToken({ ...claims, email, userType });
  return TokenPair.create(token, signRefreshToken(claims, refreshExpiresAt), expiresIn);
};

function hasSessionClaims(
  payload: string | JwtPayload,
  use: TokenUse
): payload is RefreshTokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    payload.tokenUse === use &&
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    typeof payload.sessionId === 'string' &&
    payload.sessionId.length > 0 &&
    Number.isSafeInteger(payload.iat) &&
    Number.isSafeInteger(payload.exp)
  );
}

function verifyToken(token: string, use: TokenUse): RefreshTokenPayload {
  const name = use === 'access' ? 'Access' : 'Refresh';
  try {
    const payload = jwt.verify(token, tokenSecret(use), {
      ...audienceAndIssuer(),
      algorithms: ['HS256'],
    });
    if (hasSessionClaims(payload, use)) {
      return payload;
    }
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error(`${name} token expired`);
    }
    if (!(error instanceof jwt.JsonWebTokenError)) {
      throw error;
    }
  }
  throw new Error(`Invalid ${name.toLowerCase()} token`);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const payload = verifyToken(token, 'access');
  const { email, userType } = payload;
  const role = Object.values(UserType).find((candidate) => candidate === userType);
  if (typeof email !== 'string' || !email || !role) {
    throw new Error('Invalid access token');
  }
  return { ...payload, email, userType: role };
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return verifyToken(token, 'refresh');
}
