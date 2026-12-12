import { ValueObject } from '../../../../core/value-objects/value-object';

/**
 * Email value object with RFC 5322 compliant validation.
 * Normalizes to lowercase and validates email format.
 * Supports quoted local parts, subdomains, and common email formats.
 */
export class Email extends ValueObject<string> {
  // RFC 5322 compliant regex (simplified but handles common cases including quoted strings)
  // Avoids control characters by using character class negation instead of explicit ranges
  private static readonly EMAIL_REGEX =
    /^(?:[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+|"(?:[^"\\]|\\.)*")@(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\])$/;

  private constructor(value: string) {
    super(value.toLowerCase().trim());
  }

  static create(value: string): Email {
    if (!value || typeof value !== 'string') {
      throw new Error('Email is required');
    }

    const trimmed = value.trim();
    if (!Email.EMAIL_REGEX.test(trimmed)) {
      throw new Error('Invalid email format');
    }

    return new Email(trimmed);
  }

  get value(): string {
    return this.props;
  }

  equals(other: Email): boolean {
    return other instanceof Email && this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
