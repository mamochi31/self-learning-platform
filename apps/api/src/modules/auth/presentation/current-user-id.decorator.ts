import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AUTH_REQUEST_USER_ID_KEY } from './auth.constants';

type AuthenticatedRequest = {
  [AUTH_REQUEST_USER_ID_KEY]: string;
};

export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request[AUTH_REQUEST_USER_ID_KEY];
  },
);
