import { UserNotFoundException } from '../domain/auth.exceptions';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../domain/user.repository.interface';
import { GetCurrentUserUseCase } from './get-current-user.usecase';

describe('GetCurrentUserUseCase', () => {
  const userId = 'user-1';
  let userRepository: jest.Mocked<IUserRepository>;
  let useCase: GetCurrentUserUseCase;

  beforeEach(() => {
    userRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };
    useCase = new GetCurrentUserUseCase(userRepository);
  });

  it('should return id and email when the user exists', async () => {
    const user = User.create({
      id: userId,
      email: 'user@example.com',
      passwordHash: 'hashed-password',
    });
    userRepository.findById.mockResolvedValue(user);

    const result = await useCase.execute(userId);

    expect(userRepository.findById).toHaveBeenCalledWith(userId);
    expect(result).toEqual({ id: userId, email: user.email });
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('should fail when the user does not exist', async () => {
    userRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute(userId)).rejects.toBeInstanceOf(
      UserNotFoundException,
    );
  });
});
