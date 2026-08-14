import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { CORS_ORIGIN_ENV, resolveCorsOrigin } from './http-env';

export function configureHttpApp(app: INestApplication): void {
  const origin = resolveCorsOrigin(process.env[CORS_ORIGIN_ENV]);
  app.enableCors({
    origin,
    credentials: true,
  });
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
}
