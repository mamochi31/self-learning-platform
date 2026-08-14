import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { AuthCredentialsInput } from '../application/auth-credentials.input';
import {
  AUTH_VALIDATION_EMAIL,
  AUTH_VALIDATION_EMAIL_REQUIRED,
  AUTH_VALIDATION_EMAIL_STRING,
  AUTH_VALIDATION_PASSWORD_REQUIRED,
  AUTH_VALIDATION_PASSWORD_STRING,
} from './auth.constants';

export class AuthCredentialsRequest {
  @IsString({ message: AUTH_VALIDATION_EMAIL_STRING })
  @IsNotEmpty({ message: AUTH_VALIDATION_EMAIL_REQUIRED })
  @IsEmail({}, { message: AUTH_VALIDATION_EMAIL })
  email!: string;

  @IsString({ message: AUTH_VALIDATION_PASSWORD_STRING })
  @IsNotEmpty({ message: AUTH_VALIDATION_PASSWORD_REQUIRED })
  password!: string;

  toInput(): AuthCredentialsInput {
    return {
      email: this.email,
      password: this.password,
    };
  }

  toString(): string {
    return 'AuthCredentialsRequest(email=***, password=***)';
  }
}
