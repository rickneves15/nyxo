import { DomainEvent } from '../../../../core/events/domain-event';
import type { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import type { UserType } from '../entities/user.entity';

/**
 * Base class for identity domain events.
 */
export abstract class IdentityDomainEvent extends DomainEvent {
  protected constructor(
    eventName: string,
    aggregateId: UniqueEntityID,
    payload: Record<string, unknown>
  ) {
    super(eventName, aggregateId, payload);
  }
}

export class UserCreatedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.user.created';

  constructor(userId: UniqueEntityID, payload: { email: string; userType: UserType }) {
    super(UserCreatedEvent.EVENT_NAME, userId, payload);
  }
}

/**
 * Event emitted when a new user is registered.
 */
export class UserRegisteredEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.user.registered';

  constructor(
    userId: UniqueEntityID,
    payload: {
      email: string;
      userType: UserType;
    }
  ) {
    super(UserRegisteredEvent.EVENT_NAME, userId, payload);
  }

  get email(): string {
    return this.payload.email as string;
  }

  get userType(): UserType {
    return this.payload.userType as UserType;
  }
}

/**
 * Event emitted when a user's email is verified.
 */
export class UserEmailVerifiedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.user.email_verified';

  constructor(
    userId: UniqueEntityID,
    payload: {
      email: string;
    }
  ) {
    super(UserEmailVerifiedEvent.EVENT_NAME, userId, payload);
  }

  get email(): string {
    return this.payload.email as string;
  }
}

/**
 * Event emitted when a new session is created.
 */
export class SessionCreatedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.session.created';

  constructor(
    sessionId: UniqueEntityID,
    payload: {
      userId: string;
      deviceInfo: {
        browser: string;
        os: string;
        userAgent: string;
      };
      ipAddress: string;
      expiresAt: Date;
    }
  ) {
    super(SessionCreatedEvent.EVENT_NAME, sessionId, payload);
  }

  get userId(): string {
    return this.payload.userId as string;
  }

  get deviceInfo(): { browser: string; os: string; userAgent: string } {
    return this.payload.deviceInfo as { browser: string; os: string; userAgent: string };
  }

  get ipAddress(): string {
    return this.payload.ipAddress as string;
  }

  get expiresAt(): Date {
    return this.payload.expiresAt as Date;
  }
}

/**
 * Event emitted when a session is revoked.
 */
export class SessionRevokedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.session.revoked';

  constructor(
    sessionId: UniqueEntityID,
    payload: {
      userId: string;
      reason: 'logout' | 'revoke_all' | 'expired' | 'security';
    }
  ) {
    super(SessionRevokedEvent.EVENT_NAME, sessionId, payload);
  }

  get userId(): string {
    return this.payload.userId as string;
  }

  get reason(): 'logout' | 'revoke_all' | 'expired' | 'security' {
    return this.payload.reason as 'logout' | 'revoke_all' | 'expired' | 'security';
  }
}

/**
 * Event emitted when a scanlator application is submitted.
 */
export class ScanlatorApplicationSubmittedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.scanlator_application.submitted';

  constructor(
    applicationId: UniqueEntityID,
    payload: {
      userId: string;
      languages: string[];
      roles: string[];
    }
  ) {
    super(ScanlatorApplicationSubmittedEvent.EVENT_NAME, applicationId, payload);
  }

  get userId(): string {
    return this.payload.userId as string;
  }

  get languages(): string[] {
    return this.payload.languages as string[];
  }

  get roles(): string[] {
    return this.payload.roles as string[];
  }
}

/**
 * Event emitted when a scanlator application is approved.
 */
export class ScanlatorApplicationApprovedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.scanlator_application.approved';

  constructor(
    applicationId: UniqueEntityID,
    payload: {
      userId: string;
      reviewedBy: string;
    }
  ) {
    super(ScanlatorApplicationApprovedEvent.EVENT_NAME, applicationId, payload);
  }

  get userId(): string {
    return this.payload.userId as string;
  }

  get reviewedBy(): string {
    return this.payload.reviewedBy as string;
  }
}

/**
 * Event emitted when a scanlator application is rejected.
 */
export class ScanlatorApplicationRejectedEvent extends IdentityDomainEvent {
  static readonly EVENT_NAME = 'identity.scanlator_application.rejected';

  constructor(
    applicationId: UniqueEntityID,
    payload: {
      userId: string;
      reviewedBy: string;
      reason: string;
      canReapplyAt: Date;
    }
  ) {
    super(ScanlatorApplicationRejectedEvent.EVENT_NAME, applicationId, payload);
  }

  get userId(): string {
    return this.payload.userId as string;
  }

  get reviewedBy(): string {
    return this.payload.reviewedBy as string;
  }

  get reason(): string {
    return this.payload.reason as string;
  }

  get canReapplyAt(): Date {
    return this.payload.canReapplyAt as Date;
  }
}

/**
 * Type union of all identity domain events.
 */
export type IdentityDomainEventType =
  | UserCreatedEvent
  | UserRegisteredEvent
  | UserEmailVerifiedEvent
  | SessionCreatedEvent
  | SessionRevokedEvent
  | ScanlatorApplicationSubmittedEvent
  | ScanlatorApplicationApprovedEvent
  | ScanlatorApplicationRejectedEvent;
