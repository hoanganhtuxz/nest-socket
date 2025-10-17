import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Social Login (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/auth/social-login (POST)', () => {
    it('should create new user with valid Google data', () => {
      const socialLoginData = {
        provider: 'google',
        providerId: '1234567890',
        email: 'test@example.com',
        name: 'Test User',
        avatar: 'https://example.com/avatar.jpg',
        accessToken: 'test-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.message).toBe('Login successful');
          expect(res.body.accessToken).toBeDefined();
          expect(res.body.refreshToken).toBeDefined();
          expect(res.body.user).toBeDefined();
          expect(res.body.user.email).toBe('test@example.com');
          expect(res.body.user.provider).toBe('google');
        });
    });

    it('should update existing user with new data', () => {
      const socialLoginData = {
        provider: 'google',
        providerId: '1234567890',
        email: 'test@example.com',
        name: 'Updated Test User',
        avatar: 'https://example.com/new-avatar.jpg',
        accessToken: 'test-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.user.name).toBe('Updated Test User');
        });
    });

    it('should handle Facebook login', () => {
      const socialLoginData = {
        provider: 'facebook',
        providerId: '9876543210',
        email: 'facebook@example.com',
        name: 'Facebook User',
        accessToken: 'facebook-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.user.provider).toBe('facebook');
        });
    });

    it('should return 400 for missing required fields', () => {
      const socialLoginData = {
        provider: 'google',
        // missing providerId, email, name
        accessToken: 'test-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Missing required fields');
        });
    });

    it('should return 400 for invalid email format', () => {
      const socialLoginData = {
        provider: 'google',
        providerId: '1234567890',
        email: 'invalid-email',
        name: 'Test User',
        accessToken: 'test-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Invalid email format');
        });
    });

    it('should return 400 for invalid provider', () => {
      const socialLoginData = {
        provider: 'invalid-provider',
        providerId: '1234567890',
        email: 'test@example.com',
        name: 'Test User',
        accessToken: 'test-token'
      };

      return request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Invalid provider');
        });
    });
  });

  describe('/auth/refresh (POST)', () => {
    it('should refresh token successfully', async () => {
      // First, create a user and get tokens
      const socialLoginData = {
        provider: 'google',
        providerId: '1234567890',
        email: 'refresh@example.com',
        name: 'Refresh User',
        accessToken: 'test-token'
      };

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/social-login')
        .send(socialLoginData)
        .expect(200);

      const refreshToken = loginResponse.body.refreshToken;

      // Then refresh the token
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect(200)
        .expect((res) => {
          expect(res.body.accessToken).toBeDefined();
          expect(res.body.refreshToken).toBeDefined();
          expect(res.body.user).toBeDefined();
        });
    });

    it('should return 401 for invalid refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);
    });
  });
});
