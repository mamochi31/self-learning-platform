import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { InvalidTokenError, ITokenService } from '../application/token-service.interface';
import { AUTH_COOKIE_NAME, AUTH_ERROR_UNAUTHORIZED, AUTH_REQUEST_USER_ID_KEY } from './auth.constants';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const userId = 'user-1';
  const token = 'signed-token';
  let tokenService: jest.Mocked<ITokenService>;
  let guard: JwtAuthGuard;

  beforeEach(() => {
    tokenService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };
    guard = new JwtAuthGuard(tokenService);
  });

  function contextWithCookies(cookies: unknown): ExecutionContext {
    const request: { cookies?: unknown; [AUTH_REQUEST_USER_ID_KEY]?: string } = {
      cookies,
    };
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;
  }

  it('should attach the verified user id when the cookie is valid', () => {
    tokenService.verify.mockReturnValue(userId);
    const context = contextWithCookies({ [AUTH_COOKIE_NAME]: token });

    expect(guard.canActivate(context)).toBe(true);
    expect(tokenService.verify).toHaveBeenCalledWith(token);
    expect(context.switchToHttp().getRequest()[AUTH_REQUEST_USER_ID_KEY]).toBe(
      userId,
    );
  });

  it('should reject a request without the auth cookie', () => {
    const context = contextWithCookies({});

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    expect(() => guard.canActivate(context)).toThrow(AUTH_ERROR_UNAUTHORIZED);
    expect(tokenService.verify).not.toHaveBeenCalled();
  });

  it('should reject an invalid token as unauthorized', () => {
    tokenService.verify.mockImplementation(() => {
      throw new InvalidTokenError();
    });
    const context = contextWithCookies({ [AUTH_COOKIE_NAME]: token });

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('should not hide unexpected verify errors', () => {
    const unexpected = new Error('signer unavailable');
    tokenService.verify.mockImplementation(() => {
      throw unexpected;
    });
    const context = contextWithCookies({ [AUTH_COOKIE_NAME]: token });

    expect(() => guard.canActivate(context)).toThrow(unexpected);
  });
});
