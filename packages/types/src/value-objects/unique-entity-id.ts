import { v7 as uuidv7 } from 'uuid';
import { ValueObject } from './value-object';

/**
 * Unique identifier for entities.
 * Uses UUID v7 (time-ordered) for sortable IDs by creation time.
 */
export class UniqueEntityID extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(): UniqueEntityID {
    return new UniqueEntityID(uuidv7());
  }

  static createFromString(value: string): UniqueEntityID {
    if (!value || value.trim() === '') {
      throw new Error('UniqueEntityID cannot be empty');
    }
    return new UniqueEntityID(value);
  }

  get value(): string {
    return this.props;
  }

  equals(other: UniqueEntityID): boolean {
    return other instanceof UniqueEntityID && this.props === other.props;
  }

  toString(): string {
    return this.props;
  }
}
