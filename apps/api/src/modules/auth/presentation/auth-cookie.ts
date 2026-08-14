import { CookieOptions, Response } from 'express';
import {
  AUTH_COOKIE_MAX_AGE_MS,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_PATH,
} from './auth.constants';

export function buildAuthCookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: true,
    path: AUTH_COOKIE_PATH,
    sameSite: 'lax',
    secure,
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
  };
}

export function setAuthCookie(
  response: Response,
  token: string,
  secure: boolean,
): void {
  response.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(secure));
}

export function clearAuthCookie(response: Response, secure: boolean): void {
  response.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    path: AUTH_COOKIE_PATH,
    sameSite: 'lax',
    secure,
  });
}

export function readAuthCookieValue(cookies: unknown): string | undefined {
  if (cookies === null || typeof cookies !== 'object') {
    return undefined;
  }
  const value = (cookies as Record<string, unknown>)[AUTH_COOKIE_NAME];
  if (typeof value !== 'string' || value.length === 0) {
    return undefined;
  }
  return value;
}
