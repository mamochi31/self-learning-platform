export const JWT_SECRET_ENV = 'JWT_SECRET';
export const CORS_ORIGIN_ENV = 'CORS_ORIGIN';
export const COOKIE_SECURE_ENV = 'COOKIE_SECURE';
export const DEFAULT_CORS_ORIGIN = 'http://localhost:3000';
export const COOKIE_SECURE_ENABLED_VALUE = 'true';

export function resolveCorsOrigin(corsOriginEnv: string | undefined): string {
  if (corsOriginEnv === undefined) {
    return DEFAULT_CORS_ORIGIN;
  }
  if (corsOriginEnv.trim() === '') {
    throw new Error('CORS_ORIGIN must not be empty');
  }
  return corsOriginEnv;
}

export function requireJwtSecret(secret: string | undefined): string {
  if (secret === undefined || secret.trim() === '') {
    throw new Error('JWT configuration missing');
  }
  return secret;
}

export function isCookieSecure(cookieSecureEnv: string | undefined): boolean {
  return cookieSecureEnv === COOKIE_SECURE_ENABLED_VALUE;
}
