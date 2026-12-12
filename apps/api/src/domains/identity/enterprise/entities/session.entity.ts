import { Entity } from '../../../../core/entities/entity';
import type { Optional } from '../../../../core/types/optional';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';

export interface DeviceInfo {
  browser: string;
  os: string;
  userAgent: string;
}

export interface SessionProps {
  id: UniqueEntityID;
  userId: UniqueEntityID;
  refreshTokenHash: string;
  deviceInfo: DeviceInfo;
  ipAddress: string;
  lastSeenAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export type CreateSessionProps = Optional<
  Omit<SessionProps, 'lastSeenAt' | 'revokedAt'>,
  'id' | 'createdAt'
>;

/**
 * Session entity representing a user's authenticated session.
 */
export class Session extends Entity<SessionProps> {
  private constructor(props: SessionProps) {
    super(props);
  }

  static create(props: CreateSessionProps): Session {
    const now = new Date();
    return new Session({
      id: props.id ?? UniqueEntityID.create(),
      userId: props.userId,
      refreshTokenHash: props.refreshTokenHash,
      deviceInfo: props.deviceInfo,
      ipAddress: props.ipAddress,
      lastSeenAt: now,
      expiresAt: props.expiresAt,
      revokedAt: null,
      createdAt: props.createdAt ?? now,
    });
  }

  static reconstitute(props: SessionProps): Session {
    return new Session(props);
  }

  get id(): UniqueEntityID {
    return this.props.id;
  }

  get userId(): UniqueEntityID {
    return this.props.userId;
  }

  get refreshTokenHash(): string {
    return this.props.refreshTokenHash;
  }

  get deviceInfo(): DeviceInfo {
    return this.props.deviceInfo;
  }

  get userAgent(): string {
    return this.props.deviceInfo.userAgent;
  }

  get ipAddress(): string {
    return this.props.ipAddress;
  }

  get lastSeenAt(): Date {
    return this.props.lastSeenAt;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get revokedAt(): Date | null {
    return this.props.revokedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  /**
   * Checks if the session has expired.
   */
  isExpired(): boolean {
    return new Date() >= this.props.expiresAt;
  }

  /**
   * Checks if the session has been revoked.
   */
  isRevoked(): boolean {
    return this.props.revokedAt !== null;
  }

  /**
   * Checks if the session is valid (not expired and not revoked).
   */
  isValid(): boolean {
    return !this.isExpired() && !this.isRevoked();
  }

  /**
   * Updates the last seen timestamp.
   */
  touch(): void {
    this.props.lastSeenAt = new Date();
  }

  /**
   * Revokes the session.
   */
  revoke(): void {
    this.props.revokedAt = new Date();
  }

  /**
   * Updates the refresh token hash (for rotation) and updates lastSeenAt.
   */
  rotateRefreshToken(newRefreshTokenHash: string, newExpiresAt: Date): void {
    this.props.refreshTokenHash = newRefreshTokenHash;
    this.props.expiresAt = newExpiresAt;
    this.props.lastSeenAt = new Date();
  }

  equals(other: Session): boolean {
    return other instanceof Session && this.id.equals(other.id);
  }
}
