import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { envConfig } from './config/env.config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend integration
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Enable validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Chat App API')
    .setDescription(
      `
# Chat App API Documentation

## Authentication Flow

This API supports social login authentication with Google and Facebook using a simplified approach.

### Social Login Flow:
1. **Frontend SDK**: Use Google/Facebook SDK to get user information
2. **Send Data**: Send user data to \`POST /auth/social-login\`
3. **Get Tokens**: Receive access token and refresh token
4. **Use Tokens**: Use access token for authenticated requests

### Token Usage:
- Use the \`access_token\` in the Authorization header: \`Bearer <access_token>\`
- Use the \`refresh_token\` to get new access tokens via \`POST /auth/refresh\`

### Supported Providers:
- Google (using Google Identity Services)
- Facebook (using Facebook SDK)

### Environment Variables Required:
- \`JWT_SECRET\` and \`JWT_REFRESH_SECRET\`
- \`MONGODB_URI\` (for database connection)
    `,
    )
    .setVersion('2.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(envConfig.server.port);
  console.log(`🚀 Server running on port ${envConfig.server.port}`);
  console.log(
    `📚 Swagger documentation available at http://localhost:${envConfig.server.port}/api`,
  );
}
bootstrap();
