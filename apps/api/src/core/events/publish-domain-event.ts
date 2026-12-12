import type { DomainEvent } from './domain-event';

export type PublishDomainEvent<Event extends DomainEvent> = (event: Event) => void | Promise<void>;
