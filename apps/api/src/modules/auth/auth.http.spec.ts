import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { configureHttpApp } from '../../configure-http-app';
import { JWT_SECRET_ENV } from '../../http-env';
import { AuthModule } from './auth.module';
import { DuplicateEmailException } from './domain/auth.exceptions';
import { User } from './domain/user.entity';
import { IUserRepository } from './domain/user.repository.interface';
import {
  AUTH_COOKIE_NAME,
  AUTH_ERROR_EMAIL_TAKEN,
  AUTH_ERROR_INVALID_CREDENTIALS,
  AUTH_ERROR_UNAUTHORIZED,
  AUTH_VALIDATION_EMAIL,
} from './presentation/auth.constants';

const TEST_JWT_SECRET = 'test-jwt-secret';
const WEB_ORIGIN = 'http://localhost:3000';

class InMemoryUserRepository implements IUserRepository {
  private readonly usersById = new Map<string, User>();
  private readonly usersByEmail = new Map<string, User>();

  seed(user: User): void {
    this.usersById.set(user.id, user);
    this.usersByEmail.set(user.email, user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.usersByEmail.get(email);
    if (user === undefined) {
      return null;
    }
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.usersById.get(id);
    if (user === undefined) {
      return null;
    }
    return user;
  }

  async create(email: string, passwordHash: string): Promise<User> {
    if (this.usersByEmail.has(email)) {
      throw new DuplicateEmailException();
    }
    const user = User.create({
      id: randomUUID(),
      email,
      passwordHash,
    });
    this.usersById.set(user.id, user);
    this.usersByEmail.set(email, user);
    return user;
  }
}

function authSetCookieHeaders(header: string | string[] | undefined): string[] {
  if (header === undefined) {
    return [];
  }
  const headers = typeof header === 'string' ? [header] : header;
  return headers.filter((cookie) => cookie.startsWith(`${AUTH_COOKIE_NAME}=`));
}

function cookieValue(setCookie: string): string {
  const pair = setCookie.split(';', 1)[0];
  return pair.slice(pair.indexOf('=') + 1);
}

describe('Auth HTTP', () => {
  let app: INestApplication;
  let users: InMemoryUserRepository;
  const previousJwtSecret = process.env[JWT_SECRET_ENV];

  beforeEach(async () => {
    process.env[JWT_SECRET_ENV] = TEST_JWT_SECRET;
    users = new InMemoryUserRepository();

    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AuthModule],
    })
      .overrideProvider(IUserRepository)
      .useValue(users)
      .compile();

    app = moduleRef.createNestApplication();
    configureHttpApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (previousJwtSecret === undefined) {
      delete process.env[JWT_SECRET_ENV];
    } else {
      process.env[JWT_SECRET_ENV] = previousJwtSecret;
    }
  });

  describe('POST /auth/register', () => {
    it('should create a user, store a hash, and set an httpOnly cookie', async () => {
      const email = 'register@example.com';
      const password = 'plain-password';

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password })
        .expect(201);

      expect(Object.keys(response.body).sort()).toEqual(['email', 'id']);
      expect(response.body.email).toBe(email);
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).not.toHaveProperty('passwordHash');

      const stored = await users.findByEmail(email);
      expect(stored).not.toBeNull();
      expect(stored?.passwordHash).not.toBe(password);
      expect(stored?.passwordHash?.startsWith('$2')).toBe(true);

      const cookies = authSetCookieHeaders(response.headers['set-cookie']);
      expect(cookies).toHaveLength(1);
      expect(cookies[0]).toMatch(/HttpOnly/i);
      expect(cookieValue(cookies[0])).not.toBe(password);
      expect(cookieValue(cookies[0])).not.toBe(stored?.passwordHash);
    });

    it('should reject a duplicate email with 409', async () => {
      const email = 'duplicate@example.com';
      const password = 'plain-password';
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password })
        .expect(201);

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password })
        .expect(409);

      expect(response.body.message).toBe(AUTH_ERROR_EMAIL_TAKEN);
      expect(authSetCookieHeaders(response.headers['set-cookie'])).toEqual([]);
    });

    it('should reject an invalid email with 400', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'not-an-email', password: 'plain-password' })
        .expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toEqual(
        expect.arrayContaining([AUTH_VALIDATION_EMAIL]),
      );
    });
  });

  describe('POST /auth/login', () => {
    const email = 'login@example.com';
    const password = 'plain-password';

    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password })
        .expect(201);
    });

    it('should set an httpOnly cookie when credentials match', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);

      expect(Object.keys(response.body).sort()).toEqual(['email', 'id']);
      expect(response.body.email).toBe(email);
      const cookies = authSetCookieHeaders(response.headers['set-cookie']);
      expect(cookies).toHaveLength(1);
      expect(cookies[0]).toMatch(/HttpOnly/i);
    });

    it('should reject a wrong password without setting the auth cookie', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrong-password' })
        .expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_INVALID_CREDENTIALS);
      expect(authSetCookieHeaders(response.headers['set-cookie'])).toEqual([]);
    });

    it('should reject an unknown email without setting the auth cookie', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'missing@example.com', password })
        .expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_INVALID_CREDENTIALS);
      expect(authSetCookieHeaders(response.headers['set-cookie'])).toEqual([]);
    });

    it('should reject a user whose passwordHash is null', async () => {
      const nullHashEmail = 'legacy@example.com';
      users.seed(
        User.create({
          id: randomUUID(),
          email: nullHashEmail,
          passwordHash: null,
        }),
      );

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: nullHashEmail, password })
        .expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_INVALID_CREDENTIALS);
      expect(authSetCookieHeaders(response.headers['set-cookie'])).toEqual([]);
    });
  });

  describe('GET /auth/me and POST /auth/logout', () => {
    it('should reject /auth/me without a cookie', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_UNAUTHORIZED);
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).not.toHaveProperty('passwordHash');
    });

    it('should return id and email only after login', async () => {
      const email = 'me@example.com';
      const password = 'plain-password';
      const agent = request.agent(app.getHttpServer());

      const registered = await agent
        .post('/auth/register')
        .send({ email, password })
        .expect(201);

      const response = await agent.get('/auth/me').expect(200);

      expect(Object.keys(response.body).sort()).toEqual(['email', 'id']);
      expect(response.body).toEqual({
        id: registered.body.id,
        email,
      });
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).not.toHaveProperty('passwordHash');
    });

    it('should reject /auth/me after logout', async () => {
      const agent = request.agent(app.getHttpServer());
      await agent
        .post('/auth/register')
        .send({ email: 'logout@example.com', password: 'plain-password' })
        .expect(201);

      await agent.post('/auth/logout').expect(204);
      const response = await agent.get('/auth/me').expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_UNAUTHORIZED);
    });

    it('should reject /auth/me when the cookie token is invalid', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Cookie', `${AUTH_COOKIE_NAME}=not-a-jwt`)
        .expect(401);

      expect(response.body.message).toBe(AUTH_ERROR_UNAUTHORIZED);
    });
  });

  describe('CORS', () => {
    it('should allow the web origin with credentials', async () => {
      const response = await request(app.getHttpServer())
        .options('/auth/login')
        .set('Origin', WEB_ORIGIN)
        .set('Access-Control-Request-Method', 'POST');

      expect(response.headers['access-control-allow-origin']).toBe(WEB_ORIGIN);
      expect(response.headers['access-control-allow-credentials']).toBe('true');
    });

    it('should not reflect a disallowed origin', async () => {
      const disallowedOrigin = 'http://evil.example';
      const response = await request(app.getHttpServer())
        .options('/auth/login')
        .set('Origin', disallowedOrigin)
        .set('Access-Control-Request-Method', 'POST');

      const allowedOrigin = response.headers['access-control-allow-origin'];
      expect(allowedOrigin).not.toBe(disallowedOrigin);
      expect(allowedOrigin).not.toBe('*');
    });
  });
});
