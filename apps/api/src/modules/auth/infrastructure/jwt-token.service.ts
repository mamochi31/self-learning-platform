import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  InvalidTokenError,
  ITokenService,
} from '../application/token-service.interface';

type AuthJwtPayload = {
  sub?: unknown;
};

function isJwtVerifyFailure(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return (
    error.name === 'JsonWebTokenError' ||
    error.name === 'TokenExpiredError' ||
    error.name === 'NotBeforeError'
  );
}

@Injectable()
export class JwtTokenService implements ITokenService {
  constructor(private readonly jwtService: JwtService) {}

  sign(userId: string): string {
    return this.jwtService.sign({ sub: userId });
  }

  verify(token: string): string {
    try {
      const payload = this.jwtService.verify<AuthJwtPayload>(token);
      if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
        throw new InvalidTokenError();
      }
      return payload.sub;
    } catch (error) {
      if (error instanceof InvalidTokenError) {
        throw error;
      }
      if (isJwtVerifyFailure(error)) {
        throw new InvalidTokenError();
      }
      throw error;
    }
  }
}
