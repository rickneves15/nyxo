import { createHash } from 'node:crypto';
import { UniqueEntityID } from '@nyxo/types';
import { type CreateSessionProps, Session } from '../../enterprise/entities/session.entity';
import type { User, UserType } from '../../enterprise/entities/user.entity';
import type { TokenPair } from '../../enterprise/value-objects/token-pair.vo';

export type SessionClient = Pick<CreateSessionProps, 'deviceInfo' | 'ipAddress'>;

export type IssueTokenPair = (claims: {
  sub: string;
  email: string;
  userType: UserType;
  sessionId: UniqueEntityID;
  refreshExpiresAt: Date;
}) => TokenPair;

export interface SessionOutput<Body> {
  body: Body;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export class SessionIssuer {
  constructor(
    private readonly issueTokenPair: IssueTokenPair,
    private readonly refreshTtlMs: number
  ) {}

  issue(user: User, client: SessionClient): { session: Session; tokens: TokenPair } {
    const id = UniqueEntityID.create();
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + this.refreshTtlMs);
    const tokens = this.issueTokenPair({
      sub: user.id.toString(),
      email: user.email.value,
      userType: user.userType,
      sessionId: id,
      refreshExpiresAt: expiresAt,
    });
    const session = Session.create({
      ...client,
      id,
      userId: user.id,
      refreshTokenHash: hashRefreshToken(tokens.refreshToken),
      createdAt,
      expiresAt,
    });
    return { session, tokens };
  }
}
