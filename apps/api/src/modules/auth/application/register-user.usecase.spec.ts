import { DuplicateEmailException } from '../domain/auth.exceptions';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../domain/user.repository.interface';
import { IPasswordHasher } from './password-hasher.interface';
import { RegisterUserUseCase } from './register-user.usecase';

describe('RegisterUserUseCase', () => {
  const email = 'user@example.com';
  const password = 'plain-password';
  const passwordHash = 'hashed-password';
  const savedUser = User.create({
    id: 'user-1',
    email,
    passwordHash,
  });

  let userRepository: jest.Mocked<IUserRepository>;
  let passwordHasher: jest.Mocked<IPasswordHasher>;
  let useCase: RegisterUserUseCase;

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
    useCase = new RegisterUserUseCase(userRepository, passwordHasher);
  });

  it('should hash the password and persist the user when email is unused', async () => {
    userRepository.findByEmail.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue(passwordHash);
    userRepository.create.mockResolvedValue(savedUser);

    const result = await useCase.execute({ email, password });

    expect(passwordHasher.hash).toHaveBeenCalledWith(password);
    expect(userRepository.create).toHaveBeenCalledWith(email, passwordHash);
    expect(result).toEqual({ id: savedUser.id, email });
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('should reject registration when the email is already used', async () => {
    userRepository.findByEmail.mockResolvedValue(savedUser);

    await expect(useCase.execute({ email, password })).rejects.toBeInstanceOf(
      DuplicateEmailException,
    );
    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(userRepository.create).not.toHaveBeenCalled();
  });
});
