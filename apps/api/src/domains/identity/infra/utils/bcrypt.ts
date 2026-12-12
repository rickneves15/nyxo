import * as bcrypt from 'bcrypt';

const BCRYPT_COST = 12;

/**
 * Hashes a plain text password using bcrypt with cost 12.
 */
export async function hash(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

/**
 * Verifies a plain text password against a bcrypt hash.
 */
export async function verify(plain: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}
