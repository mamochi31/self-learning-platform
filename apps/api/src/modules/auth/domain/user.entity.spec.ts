import { User } from './user.entity';

describe('User', () => {
  const validProps = {
    id: 'user-1',
    email: 'user@example.com',
    passwordHash: 'hashed-value',
  };

  it('should create a user when id, email, and hash are present', () => {
    const user = User.create(validProps);

    expect(user.id).toBe(validProps.id);
    expect(user.email).toBe(validProps.email);
    expect(user.passwordHash).toBe(validProps.passwordHash);
  });

  it('should allow a null passwordHash for existing rows', () => {
    const user = User.create({ ...validProps, passwordHash: null });

    expect(user.passwordHash).toBeNull();
  });

  it('should reject an empty id', () => {
    expect(() => User.create({ ...validProps, id: '   ' })).toThrow('id is required');
  });

  it('should reject an empty email', () => {
    expect(() => User.create({ ...validProps, email: '' })).toThrow(
      'email is required',
    );
  });

  it('should reject an empty passwordHash string', () => {
    expect(() => User.create({ ...validProps, passwordHash: '  ' })).toThrow(
      'passwordHash must not be empty',
    );
  });

  it('should not include credential values in toString', () => {
    const user = User.create(validProps);
    const rendered = user.toString();

    expect(rendered).not.toContain(validProps.email);
    expect(rendered).not.toContain(validProps.passwordHash);
  });
});
