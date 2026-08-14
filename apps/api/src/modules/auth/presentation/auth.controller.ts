import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Res,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { COOKIE_SECURE_ENV, isCookieSecure } from '../../../http-env';
import { GetCurrentUserUseCase } from '../application/get-current-user.usecase';
import { LoginUserUseCase } from '../application/login-user.usecase';
import { RegisterUserUseCase } from '../application/register-user.usecase';
import { ITokenService } from '../application/token-service.interface';
import { AuthCredentialsRequest } from './auth-credentials.request';
import { AuthUserResponse } from './auth-user.response';
import { clearAuthCookie, setAuthCookie } from './auth-cookie';
import { AuthExceptionFilter } from './auth.exception-filter';
import { CurrentUserId } from './current-user-id.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
@UseFilters(AuthExceptionFilter)
export class AuthController {
  private readonly cookieSecure: boolean;

  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    @Inject(ITokenService)
    private readonly tokenService: ITokenService,
  ) {
    this.cookieSecure = isCookieSecure(process.env[COOKIE_SECURE_ENV]);
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: AuthCredentialsRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserResponse> {
    const user = await this.registerUserUseCase.execute(body.toInput());
    this.attachAuthCookie(response, user.id);
    return AuthUserResponse.from(user);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: AuthCredentialsRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserResponse> {
    const user = await this.loginUserUseCase.execute(body.toInput());
    this.attachAuthCookie(response, user.id);
    return AuthUserResponse.from(user);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response): void {
    clearAuthCookie(response, this.cookieSecure);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUserId() userId: string): Promise<AuthUserResponse> {
    const user = await this.getCurrentUserUseCase.execute(userId);
    return AuthUserResponse.from(user);
  }

  private attachAuthCookie(response: Response, userId: string): void {
    setAuthCookie(response, this.tokenService.sign(userId), this.cookieSecure);
  }
}
