import {
  COOKIE_SECURE_ENABLED_VALUE,
  DEFAULT_CORS_ORIGIN,
  isCookieSecure,
  requireJwtSecret,
  resolveCorsOrigin,
} from './http-env';

describe('http-env', () => {
  describe('resolveCorsOrigin', () => {
    it('should use the development web origin when CORS_ORIGIN is unset', () => {
      expect(resolveCorsOrigin(undefined)).toBe(DEFAULT_CORS_ORIGIN);
    });

    it('should use the configured origin when CORS_ORIGIN is set', () => {
      expect(resolveCorsOrigin('https://app.example')).toBe(
        'https://app.example',
      );
    });

    it('should reject a blank CORS_ORIGIN', () => {
      expect(() => resolveCorsOrigin('   ')).toThrow(
        'CORS_ORIGIN must not be empty',
      );
    });
  });

  describe('requireJwtSecret', () => {
    it('should return the configured secret', () => {
      expect(requireJwtSecret('configured-secret')).toBe('configured-secret');
    });

    it('should fail when the secret is missing', () => {
      expect(() => requireJwtSecret(undefined)).toThrow(
        'JWT configuration missing',
      );
    });

    it('should fail when the secret is blank', () => {
      expect(() => requireJwtSecret('  ')).toThrow('JWT configuration missing');
    });
  });

  describe('isCookieSecure', () => {
    it('should enable secure only for the exact true value', () => {
      expect(isCookieSecure(COOKIE_SECURE_ENABLED_VALUE)).toBe(true);
      expect(isCookieSecure('false')).toBe(false);
      expect(isCookieSecure(undefined)).toBe(false);
      expect(isCookieSecure('TRUE')).toBe(false);
    });
  });
});
