import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InvalidTokenError, ITokenService } from '../application/token-service.interface';
import { AUTH_ERROR_UNAUTHORIZED, AUTH_REQUEST_USER_ID_KEY } from './auth.constants';
import { readAuthCookieValue } from './auth-cookie';

type AuthGuardRequest = {
  cookies?: unknown;
  [AUTH_REQUEST_USER_ID_KEY]?: string;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(ITokenService)
    private readonly tokenService: ITokenService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthGuardRequest>();
    const token = readAuthCookieValue(request.cookies);
    if (token === undefined) {
      throw new UnauthorizedException(AUTH_ERROR_UNAUTHORIZED);
    }

    try {
      request[AUTH_REQUEST_USER_ID_KEY] = this.tokenService.verify(token);
      return true;
    } catch (error) {
      if (error instanceof InvalidTokenError) {
        throw new UnauthorizedException(AUTH_ERROR_UNAUTHORIZED);
      }
      throw error;
    }
  }
}
