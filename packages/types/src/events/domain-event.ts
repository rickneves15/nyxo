import type { UniqueEntityID } from '../value-objects/unique-entity-id';

/**
 * Base class for domain events.
 */
export abstract class DomainEvent {
  public readonly eventName: string;
  public readonly aggregateId: UniqueEntityID;
  public readonly payload: Record<string, unknown>;
  public readonly occurredAt: Date;

  protected constructor(
    eventName: string,
    aggregateId: UniqueEntityID,
    payload: Record<string, unknown>
  ) {
    this.eventName = eventName;
    this.aggregateId = aggregateId;
    this.payload = Object.freeze(payload);
    this.occurredAt = new Date();
  }
}
