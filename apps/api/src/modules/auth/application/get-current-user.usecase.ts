import { Inject, Injectable } from '@nestjs/common';
import { PublicUser, toPublicUser } from './public-user';
import { UserNotFoundException } from '../domain/auth.exceptions';
import { IUserRepository } from '../domain/user.repository.interface';

@Injectable()
export class GetCurrentUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string): Promise<PublicUser> {
    const user = await this.userRepository.findById(userId);
    if (user === null) {
      throw new UserNotFoundException();
    }
    return toPublicUser(user);
  }
}
