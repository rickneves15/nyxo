/**
 * Base class for value objects.
 * Value objects are immutable and compared by their values.
 */
export abstract class ValueObject<T> {
  protected readonly props: T;

  protected constructor(props: T) {
    this.props = Object.freeze(props);
  }

  get value(): T {
    return this.props;
  }

  abstract equals(other: ValueObject<T>): boolean;

  toString(): string {
    return JSON.stringify(this.props);
  }
}
