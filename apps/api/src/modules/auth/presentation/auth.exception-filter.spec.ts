import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import {
  AuthenticationFailedException,
  DuplicateEmailException,
  UserNotFoundException,
} from '../domain/auth.exceptions';
import {
  AUTH_ERROR_EMAIL_TAKEN,
  AUTH_ERROR_INVALID_CREDENTIALS,
  AUTH_ERROR_UNAUTHORIZED,
} from './auth.constants';
import { AuthExceptionFilter } from './auth.exception-filter';

describe('AuthExceptionFilter', () => {
  const filter = new AuthExceptionFilter();

  function hostWithResponse(response: { status: jest.Mock; json: jest.Mock }): ArgumentsHost {
    return {
      switchToHttp: () => ({
        getResponse: () => response,
      }),
    } as ArgumentsHost;
  }

  function createResponse(): { status: jest.Mock; json: jest.Mock } {
    const response = {
      status: jest.fn(),
      json: jest.fn(),
    };
    response.status.mockReturnValue(response);
    return response;
  }

  it('should map duplicate email to 409', () => {
    const response = createResponse();

    filter.catch(new DuplicateEmailException(), hostWithResponse(response));

    expect(response.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.CONFLICT,
        message: AUTH_ERROR_EMAIL_TAKEN,
      }),
    );
  });

  it('should map authentication failure to 401 without distinguishing the reason', () => {
    const response = createResponse();

    filter.catch(
      new AuthenticationFailedException(),
      hostWithResponse(response),
    );

    expect(response.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: AUTH_ERROR_INVALID_CREDENTIALS,
      }),
    );
  });

  it('should map a missing current user to 401', () => {
    const response = createResponse();

    filter.catch(new UserNotFoundException(), hostWithResponse(response));

    expect(response.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: AUTH_ERROR_UNAUTHORIZED,
      }),
    );
  });
});
