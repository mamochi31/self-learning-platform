import { PublicUser } from '../application/public-user';

export class AuthUserResponse {
  readonly id: string;
  readonly email: string;

  private constructor(id: string, email: string) {
    this.id = id;
    this.email = email;
  }

  static from(user: PublicUser): AuthUserResponse {
    return new AuthUserResponse(user.id, user.email);
  }
}
