import * as bcrypt from 'bcrypt';
import { ValueObject } from '../../../../core/value-objects/value-object';

/**
 * Error thrown when password validation fails.
 * Allows application layer to map to 400/422 instead of 500.
 */
export class InvalidPasswordError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPasswordError';
  }
}

/**
 * PasswordHash value object representing a bcrypt-hashed password.
 * Always stores the hash, never plain text.
 * Plain passwords are validated as strings at the application boundary and immediately hashed.
 */
export class PasswordHash extends ValueObject<string> {
  private static readonly MIN_LENGTH = 8;
  private static readonly MAX_BYTES = 72; // bcrypt truncates silently beyond 72 bytes
  private static readonly BCRYPT_COST = 12;
  // Matches $2a$, $2b$, $2y$ followed by cost (04-31) and 22-char salt + 31-char hash
  private static readonly BCRYPT_FORMAT = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

  private constructor(value: string) {
    super(value);
  }

  static createFromHash(hash: string): PasswordHash {
    if (!hash || typeof hash !== 'string') {
      throw new InvalidPasswordError('Password hash is required');
    }

    if (!PasswordHash.BCRYPT_FORMAT.test(hash)) {
      throw new InvalidPasswordError('Invalid bcrypt hash format');
    }

    return new PasswordHash(hash);
  }

  static async createFromPlain(plainPassword: string): Promise<PasswordHash> {
    PasswordHash.validatePlain(plainPassword);

    const hash = await bcrypt.hash(plainPassword, PasswordHash.BCRYPT_COST);
    return new PasswordHash(hash);
  }

  static validatePlain(plainPassword: string): void {
    if (!plainPassword || typeof plainPassword !== 'string') {
      throw new InvalidPasswordError('Password is required');
    }

    if (plainPassword.length < PasswordHash.MIN_LENGTH) {
      throw new InvalidPasswordError(
        `Password must be at least ${PasswordHash.MIN_LENGTH} characters`
      );
    }

    const byteLength = Buffer.byteLength(plainPassword, 'utf8');
    if (byteLength > PasswordHash.MAX_BYTES) {
      throw new InvalidPasswordError(
        `Password must not exceed ${PasswordHash.MAX_BYTES} bytes (UTF-8)`
      );
    }
  }

  get value(): string {
    return this.props;
  }

  async verify(plainPassword: string): Promise<boolean> {
    if (
      !plainPassword ||
      typeof plainPassword !== 'string' ||
      Buffer.byteLength(plainPassword, 'utf8') > PasswordHash.MAX_BYTES
    ) {
      return false;
    }
    return bcrypt.compare(plainPassword, this.props);
  }

  /**
   * Returns true if the hash was generated with a cost lower than current BCRYPT_COST.
   * Allows rehashing on next successful login when cost is increased.
   */
  needsRehash(): boolean {
    // Extract cost from hash: $2b$12$... -> 12
    const match = this.props.match(/^\$2[aby]\$(\d{2})\$/);
    if (!match?.[1]) {
      return true; // Unknown format, assume rehash needed
    }
    const hashCost = parseInt(match[1], 10);
    return hashCost < PasswordHash.BCRYPT_COST;
  }

  /**
   * Prevents accidental hash exposure in logs/serialization.
   * Use .value for explicit access in mapper/repository.
   */
  toString(): string {
    return '[PROTECTED]';
  }

  toJSON(): string {
    return '[PROTECTED]';
  }

  equals(other: PasswordHash): boolean {
    return other instanceof PasswordHash && this.props === other.props;
  }
}
