import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import {
  type CreateSessionProps,
  Session,
} from '@/domains/identity/enterprise/entities/session.entity'
import type { User, UserType } from '@/domains/identity/enterprise/entities/user.entity'
import type { TokenPair } from '@/domains/identity/enterprise/value-objects/token-pair.vo'

export type SessionClientMetadata = Pick<CreateSessionProps, 'deviceInfo' | 'ipAddress'>

export type IssueTokenPair = (claims: {
  sub: string
  email: string
  userType: UserType
  sessionId: UniqueEntityID
  refreshExpiresAt: Date
}) => TokenPair

export type DigestRefreshToken = (token: string) => string

interface RefreshCredentials {
  refreshToken: string
  refreshExpiresAt: Date
}

export interface SessionOutput<Body> extends RefreshCredentials {
  body: Body
}

export class SessionIssuer {
  constructor(
    private readonly issueTokenPair: IssueTokenPair,
    private readonly digestRefreshToken: DigestRefreshToken,
    private readonly refreshTtlMs: number
  ) {}

  issue(
    user: User,
    client: SessionClientMetadata
  ): { session: Session; accessToken: string; refresh: RefreshCredentials } {
    const id = UniqueEntityID.create()
    const createdAt = new Date()
    const expiresAt = new Date(createdAt.getTime() + this.refreshTtlMs)
    const tokens = this.issueTokenPair({
      sub: user.id.toString(),
      email: user.email.value,
      userType: user.userType,
      sessionId: id,
      refreshExpiresAt: expiresAt,
    })
    const session = Session.create({
      ...client,
      id,
      userId: user.id,
      refreshTokenHash: this.digestRefreshToken(tokens.refreshToken),
      createdAt,
      expiresAt,
    })
    return {
      session,
      accessToken: tokens.accessToken,
      refresh: { refreshToken: tokens.refreshToken, refreshExpiresAt: expiresAt },
    }
  }
}
