import type { IdentityDomainEvent } from '../../enterprise/events/identity-events';

/** Accepts the event after persistence. Delivery must not fail the authentication operation. */
export type PublishIdentityEvent = (event: IdentityDomainEvent) => void;
