import { Inject, Injectable } from '@nestjs/common';
import { AuthCredentialsInput } from './auth-credentials.input';
import { IPasswordHasher } from './password-hasher.interface';
import { PublicUser, toPublicUser } from './public-user';
import { DuplicateEmailException } from '../domain/auth.exceptions';
import { IUserRepository } from '../domain/user.repository.interface';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
    @Inject(IPasswordHasher)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: AuthCredentialsInput): Promise<PublicUser> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing !== null) {
      throw new DuplicateEmailException();
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = await this.userRepository.create(input.email, passwordHash);
    return toPublicUser(user);
  }
}
