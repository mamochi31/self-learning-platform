import { Response } from 'express';
import {
  AUTH_COOKIE_MAX_AGE_MS,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_PATH,
} from './auth.constants';
import {
  buildAuthCookieOptions,
  clearAuthCookie,
  readAuthCookieValue,
  setAuthCookie,
} from './auth-cookie';

describe('auth cookie helpers', () => {
  it('should build an httpOnly cookie with matching maxAge', () => {
    const options = buildAuthCookieOptions(false);

    expect(options.httpOnly).toBe(true);
    expect(options.path).toBe(AUTH_COOKIE_PATH);
    expect(options.sameSite).toBe('lax');
    expect(options.secure).toBe(false);
    expect(options.maxAge).toBe(AUTH_COOKIE_MAX_AGE_MS);
  });

  it('should enable secure when requested', () => {
    expect(buildAuthCookieOptions(true).secure).toBe(true);
  });

  it('should set the auth cookie name and token', () => {
    const cookie = jest.fn();
    const response = { cookie } as unknown as Response;
    const token = 'signed-token';

    setAuthCookie(response, token, false);

    expect(cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      token,
      expect.objectContaining({ httpOnly: true, secure: false }),
    );
  });

  it('should clear the auth cookie with the same path and secure flag', () => {
    const clearCookie = jest.fn();
    const response = { clearCookie } as unknown as Response;

    clearAuthCookie(response, true);

    expect(clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        path: AUTH_COOKIE_PATH,
        sameSite: 'lax',
        secure: true,
      }),
    );
  });

  it('should read the auth cookie value when it is a non-empty string', () => {
    expect(
      readAuthCookieValue({ [AUTH_COOKIE_NAME]: 'signed-token' }),
    ).toBe('signed-token');
  });

  it('should return undefined when the auth cookie is missing', () => {
    expect(readAuthCookieValue({})).toBeUndefined();
    expect(readAuthCookieValue(undefined)).toBeUndefined();
    expect(readAuthCookieValue({ [AUTH_COOKIE_NAME]: '' })).toBeUndefined();
    expect(readAuthCookieValue({ [AUTH_COOKIE_NAME]: 1 })).toBeUndefined();
  });
});
