import { JwtService } from '@nestjs/jwt';
import { InvalidTokenError } from '../application/token-service.interface';
import { JwtTokenService } from './jwt-token.service';

describe('JwtTokenService', () => {
  const secret = 'test-jwt-secret';
  const userId = 'user-1';
  let tokenService: JwtTokenService;
  let jwtService: JwtService;

  beforeEach(() => {
    jwtService = new JwtService({
      secret,
      signOptions: { expiresIn: 60 },
    });
    tokenService = new JwtTokenService(jwtService);
  });

  it('should sign a token whose subject is the user id', () => {
    const token = tokenService.sign(userId);
    const payload = jwtService.verify<{ sub: string }>(token);

    expect(payload.sub).toBe(userId);
    expect(payload).not.toHaveProperty('email');
    expect(payload).not.toHaveProperty('password');
    expect(payload).not.toHaveProperty('passwordHash');
  });

  it('should return the user id when the token is valid', () => {
    const token = tokenService.sign(userId);

    expect(tokenService.verify(token)).toBe(userId);
  });

  it('should reject a malformed token', () => {
    expect(() => tokenService.verify('not-a-jwt')).toThrow(InvalidTokenError);
  });

  it('should reject an expired token', () => {
    const expired = jwtService.sign({ sub: userId }, { expiresIn: -1 });

    expect(() => tokenService.verify(expired)).toThrow(InvalidTokenError);
  });

  it('should reject a token without a subject', () => {
    const token = jwtService.sign({ role: 'user' });

    expect(() => tokenService.verify(token)).toThrow(InvalidTokenError);
  });
});
