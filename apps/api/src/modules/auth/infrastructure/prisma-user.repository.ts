import { Injectable } from '@nestjs/common';
import { Prisma } from '@repo/database';
import { PrismaService } from '../../../prisma/prisma.service';
import { DuplicateEmailException } from '../domain/auth.exceptions';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../domain/user.repository.interface';

const PRISMA_UNIQUE_CONSTRAINT_ERROR_CODE = 'P2002';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    if (record === null) {
      return null;
    }
    return this.toDomain(record);
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    if (record === null) {
      return null;
    }
    return this.toDomain(record);
  }

  async create(email: string, passwordHash: string): Promise<User> {
    try {
      const record = await this.prisma.user.create({
        data: { email, passwordHash },
      });
      return this.toDomain(record);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === PRISMA_UNIQUE_CONSTRAINT_ERROR_CODE
      ) {
        throw new DuplicateEmailException();
      }
      throw error;
    }
  }

  private toDomain(record: {
    id: string;
    email: string;
    passwordHash: string | null;
  }): User {
    return User.create({
      id: record.id,
      email: record.email,
      passwordHash: record.passwordHash,
    });
  }
}
