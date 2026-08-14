import { AuthCredentialsRequest } from './auth-credentials.request';

describe('AuthCredentialsRequest', () => {
  it('should map to use case input', () => {
    const request = new AuthCredentialsRequest();
    request.email = 'user@example.com';
    request.password = 'plain-password';

    expect(request.toInput()).toEqual({
      email: 'user@example.com',
      password: 'plain-password',
    });
  });

  it('should not include credentials in toString', () => {
    const request = new AuthCredentialsRequest();
    request.email = 'user@example.com';
    request.password = 'plain-password';
    const rendered = request.toString();

    expect(rendered).not.toContain('user@example.com');
    expect(rendered).not.toContain('plain-password');
  });
});
