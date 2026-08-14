import { Inject, Injectable } from '@nestjs/common';
import { AuthCredentialsInput } from './auth-credentials.input';
import { IPasswordHasher } from './password-hasher.interface';
import { PublicUser, toPublicUser } from './public-user';
import { AuthenticationFailedException } from '../domain/auth.exceptions';
import { IUserRepository } from '../domain/user.repository.interface';

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
    @Inject(IPasswordHasher)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: AuthCredentialsInput): Promise<PublicUser> {
    const user = await this.userRepository.findByEmail(input.email);
    if (user === null || user.passwordHash === null) {
      throw new AuthenticationFailedException();
    }

    const matches = await this.passwordHasher.compare(
      input.password,
      user.passwordHash,
    );
    if (!matches) {
      throw new AuthenticationFailedException();
    }

    return toPublicUser(user);
  }
}
