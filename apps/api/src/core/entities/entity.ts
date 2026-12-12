import type { UniqueEntityID } from '../value-objects/unique-entity-id';

/**
 * Base class for entities.
 * Entities have a unique identity and are compared by their ID.
 */
export abstract class Entity<T extends { id: UniqueEntityID }> {
  protected readonly props: T;

  protected constructor(props: T) {
    this.props = props;
  }

  get id(): UniqueEntityID {
    return this.props.id;
  }

  equals(other: Entity<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    if (!(other instanceof Entity)) {
      return false;
    }
    return this.id.equals(other.id);
  }
}
