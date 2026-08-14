import { BcryptPasswordHasher } from './bcrypt-password-hasher';

describe('BcryptPasswordHasher', () => {
  const hasher = new BcryptPasswordHasher();
  const password = 'plain-password';

  it('should hash a password without keeping the plaintext', async () => {
    const passwordHash = await hasher.hash(password);

    expect(passwordHash).not.toBe(password);
    expect(passwordHash.startsWith('$2')).toBe(true);
  });

  it('should accept the original password against its hash', async () => {
    const passwordHash = await hasher.hash(password);

    await expect(hasher.compare(password, passwordHash)).resolves.toBe(true);
  });

  it('should reject a different password against the hash', async () => {
    const passwordHash = await hasher.hash(password);

    await expect(hasher.compare('other-password', passwordHash)).resolves.toBe(
      false,
    );
  });
});
