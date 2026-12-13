import { expect, it } from 'vitest';
import { hash, verify } from './bcrypt';

it('uses the domain password policy and bcrypt cost 12', async () => {
  const password = 'mangá seguro';
  const passwordHash = await hash(password);

  expect(passwordHash).toMatch(/^\$2[aby]\$12\$/);
  await expect(verify(password, passwordHash)).resolves.toBe(true);
  await expect(verify(password, 'invalid hash')).resolves.toBe(false);
  await expect(hash('é'.repeat(37))).rejects.toThrow('72 bytes');
});
