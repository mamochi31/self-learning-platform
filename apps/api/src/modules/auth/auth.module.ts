import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JWT_SECRET_ENV, requireJwtSecret } from '../../http-env';
import { GetCurrentUserUseCase } from './application/get-current-user.usecase';
import { LoginUserUseCase } from './application/login-user.usecase';
import { IPasswordHasher } from './application/password-hasher.interface';
import { RegisterUserUseCase } from './application/register-user.usecase';
import { ITokenService } from './application/token-service.interface';
import { IUserRepository } from './domain/user.repository.interface';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/jwt-token.service';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { JWT_EXPIRES_IN_SECONDS } from './presentation/auth.constants';
import { AuthController } from './presentation/auth.controller';
import { JwtAuthGuard } from './presentation/jwt-auth.guard';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: requireJwtSecret(process.env[JWT_SECRET_ENV]),
        signOptions: { expiresIn: JWT_EXPIRES_IN_SECONDS },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    RegisterUserUseCase,
    LoginUserUseCase,
    GetCurrentUserUseCase,
    JwtAuthGuard,
    {
      provide: IUserRepository,
      useClass: PrismaUserRepository,
    },
    {
      provide: IPasswordHasher,
      useClass: BcryptPasswordHasher,
    },
    {
      provide: ITokenService,
      useClass: JwtTokenService,
    },
  ],
})
export class AuthModule {}
