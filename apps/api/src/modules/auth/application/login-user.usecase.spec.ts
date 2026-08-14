import { AuthenticationFailedException } from '../domain/auth.exceptions';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../domain/user.repository.interface';
import { IPasswordHasher } from './password-hasher.interface';
import { LoginUserUseCase } from './login-user.usecase';

describe('LoginUserUseCase', () => {
  const email = 'user@example.com';
  const password = 'plain-password';
  const passwordHash = 'hashed-password';

  let userRepository: jest.Mocked<IUserRepository>;
  let passwordHasher: jest.Mocked<IPasswordHasher>;
  let useCase: LoginUserUseCase;

  beforeEach(() => {
    userRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };
    passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };
    useCase = new LoginUserUseCase(userRepository, passwordHasher);
  });

  it('should return the public user when credentials match', async () => {
    const user = User.create({ id: 'user-1', email, passwordHash });
    userRepository.findByEmail.mockResolvedValue(user);
    passwordHasher.compare.mockResolvedValue(true);

    const result = await useCase.execute({ email, password });

    expect(passwordHasher.compare).toHaveBeenCalledWith(password, passwordHash);
    expect(result).toEqual({ id: user.id, email });
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('should fail when the email does not exist', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    await expect(useCase.execute({ email, password })).rejects.toBeInstanceOf(
      AuthenticationFailedException,
    );
    expect(passwordHasher.compare).not.toHaveBeenCalled();
  });

  it('should fail when passwordHash is null', async () => {
    const user = User.create({ id: 'user-1', email, passwordHash: null });
    userRepository.findByEmail.mockResolvedValue(user);

    await expect(useCase.execute({ email, password })).rejects.toBeInstanceOf(
      AuthenticationFailedException,
    );
    expect(passwordHasher.compare).not.toHaveBeenCalled();
  });

  it('should fail when the password does not match', async () => {
    const user = User.create({ id: 'user-1', email, passwordHash });
    userRepository.findByEmail.mockResolvedValue(user);
    passwordHasher.compare.mockResolvedValue(false);

    await expect(useCase.execute({ email, password })).rejects.toBeInstanceOf(
      AuthenticationFailedException,
    );
  });
});
