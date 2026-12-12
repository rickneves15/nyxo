import type { DomainEvent } from '@nyxo/types';

export type PublishDomainEvent<Event extends DomainEvent> = (event: Event) => void | Promise<void>;
