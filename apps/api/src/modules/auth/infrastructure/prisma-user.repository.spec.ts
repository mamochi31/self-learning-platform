import { Prisma } from '@repo/database';
import { DuplicateEmailException } from '../domain/auth.exceptions';
import { PrismaUserRepository } from './prisma-user.repository';

describe('PrismaUserRepository', () => {
  const record = {
    id: 'user-1',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
  };

  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
    };
  };
  let repository: PrismaUserRepository;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
    repository = new PrismaUserRepository(prisma as never);
  });

  it('should return a domain user when findByEmail finds a row', async () => {
    prisma.user.findUnique.mockResolvedValue(record);

    const user = await repository.findByEmail(record.email);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: record.email },
    });
    expect(user).toEqual(
      expect.objectContaining({
        id: record.id,
        email: record.email,
        passwordHash: record.passwordHash,
      }),
    );
  });

  it('should return null when findByEmail finds no row', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(repository.findByEmail(record.email)).resolves.toBeNull();
  });

  it('should return a domain user when findById finds a row', async () => {
    prisma.user.findUnique.mockResolvedValue(record);

    const user = await repository.findById(record.id);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: record.id },
    });
    expect(user?.id).toBe(record.id);
  });

  it('should persist email and passwordHash on create', async () => {
    prisma.user.create.mockResolvedValue(record);

    const user = await repository.create(record.email, record.passwordHash);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { email: record.email, passwordHash: record.passwordHash },
    });
    expect(user.email).toBe(record.email);
    expect(user.passwordHash).toBe(record.passwordHash);
  });

  it('should convert a unique constraint error into DuplicateEmailException', async () => {
    const uniqueError = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      { code: 'P2002', clientVersion: '0.0.0' },
    );
    prisma.user.create.mockRejectedValue(uniqueError);

    await expect(
      repository.create(record.email, record.passwordHash),
    ).rejects.toBeInstanceOf(DuplicateEmailException);
  });

  it('should rethrow unexpected persistence errors', async () => {
    const unexpected = new Error('connection failed');
    prisma.user.create.mockRejectedValue(unexpected);

    await expect(
      repository.create(record.email, record.passwordHash),
    ).rejects.toBe(unexpected);
  });
});
