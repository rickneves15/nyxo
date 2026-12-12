import type { IdentityDomainEvent } from '../../enterprise/events/identity-events';

/** Accepts the event after persistence. */
export type PublishIdentityEvent = (event: IdentityDomainEvent) => void | Promise<void>;
