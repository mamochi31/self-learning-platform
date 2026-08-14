export const AUTH_COOKIE_NAME = 'access_token';
export const AUTH_COOKIE_PATH = '/';
export const AUTH_REQUEST_USER_ID_KEY = 'authUserId';

const JWT_EXPIRES_IN_DAYS = 7;
export const JWT_EXPIRES_IN_SECONDS = JWT_EXPIRES_IN_DAYS * 24 * 60 * 60;
export const AUTH_COOKIE_MAX_AGE_MS = JWT_EXPIRES_IN_SECONDS * 1000;

export const AUTH_ERROR_EMAIL_TAKEN = 'Email is already registered';
export const AUTH_ERROR_INVALID_CREDENTIALS = 'Invalid credentials';
export const AUTH_ERROR_UNAUTHORIZED = 'Unauthorized';

export const AUTH_VALIDATION_EMAIL = 'email must be an email';
export const AUTH_VALIDATION_EMAIL_REQUIRED = 'email should not be empty';
export const AUTH_VALIDATION_EMAIL_STRING = 'email must be a string';
export const AUTH_VALIDATION_PASSWORD_REQUIRED = 'password should not be empty';
export const AUTH_VALIDATION_PASSWORD_STRING = 'password must be a string';
