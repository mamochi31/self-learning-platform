import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import {
  AuthDomainException,
  AuthenticationFailedException,
  DuplicateEmailException,
  UserNotFoundException,
} from '../domain/auth.exceptions';
import {
  AUTH_ERROR_EMAIL_TAKEN,
  AUTH_ERROR_INVALID_CREDENTIALS,
  AUTH_ERROR_UNAUTHORIZED,
} from './auth.constants';

@Catch(AuthDomainException)
export class AuthExceptionFilter implements ExceptionFilter {
  catch(exception: AuthDomainException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const httpException = this.toHttpException(exception);
    response.status(httpException.getStatus()).json(httpException.getResponse());
  }

  private toHttpException(exception: AuthDomainException): HttpException {
    if (exception instanceof DuplicateEmailException) {
      return new ConflictException(AUTH_ERROR_EMAIL_TAKEN);
    }
    if (exception instanceof AuthenticationFailedException) {
      return new UnauthorizedException(AUTH_ERROR_INVALID_CREDENTIALS);
    }
    if (exception instanceof UserNotFoundException) {
      return new UnauthorizedException(AUTH_ERROR_UNAUTHORIZED);
    }
    throw exception;
  }
}
