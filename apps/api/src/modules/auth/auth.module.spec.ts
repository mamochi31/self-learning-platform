import { Test } from '@nestjs/testing';
import { JWT_SECRET_ENV } from '../../http-env';
import { AuthModule } from './auth.module';
import { IUserRepository } from './domain/user.repository.interface';

describe('AuthModule', () => {
  const previousJwtSecret = process.env[JWT_SECRET_ENV];

  afterEach(() => {
    if (previousJwtSecret === undefined) {
      delete process.env[JWT_SECRET_ENV];
    } else {
      process.env[JWT_SECRET_ENV] = previousJwtSecret;
    }
  });

  it('should fail to initialize when JWT_SECRET is missing', async () => {
    delete process.env[JWT_SECRET_ENV];

    await expect(
      Test.createTestingModule({
        imports: [AuthModule],
      })
        .overrideProvider(IUserRepository)
        .useValue({
          findByEmail: jest.fn(),
          findById: jest.fn(),
          create: jest.fn(),
        })
        .compile(),
    ).rejects.toThrow('JWT configuration missing');
  });
});
