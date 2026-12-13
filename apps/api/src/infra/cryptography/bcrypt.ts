import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo';

/**
 * Hashes a plain text password using bcrypt with cost 12.
 */
export async function hash(plain: string): Promise<string> {
  return (await PasswordHash.createFromPlain(plain)).value;
}

/**
 * Verifies a plain text password against a bcrypt hash.
 */
export async function verify(plain: string, hash: string): Promise<boolean> {
  try {
    return await PasswordHash.createFromHash(hash).verify(plain);
  } catch {
    return false;
  }
}
