import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Global prefix
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api');
  app.setGlobalPrefix(apiPrefix);

  // Cookie parser middleware
  app.use(cookieParser());

  // CORS
  app.enableCors({
    origin: configService.get<string>('app.corsOrigin'),
    credentials: true,
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Student Management API')
    .setDescription(`
      Advanced Student Management System with NestJS and Clean Architecture
      
      ## Features
      - JWT Authentication with refresh tokens
      - Role-based authorization (Admin, Teacher, Student)
      - Comprehensive student management
      - Advanced filtering and search
      - Real-time updates (coming soon)
      - File upload support (coming soon)
      
      ## Authentication
      1. Register or login to get access token
      2. Use Bearer token in Authorization header
      3. Refresh tokens are handled automatically via HTTP-only cookies
      
      ## Roles
      - **Admin**: Full system access
      - **Teacher**: Student management and statistics
      - **Student**: View access only
    `)
    .setVersion('1.0')
    .setContact('Development Team', 'https://example.com', 'dev@example.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.example.com', 'Production server')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addCookieAuth('refreshToken', {
      type: 'apiKey',
      in: 'cookie',
      name: 'refreshToken',
      description: 'Refresh token stored in HTTP-only cookie',
    })
    .addTag('Authentication', 'User authentication and session management')
    .addTag('Students', 'Student management operations')
    .addTag('Users', 'User management operations')
    .addTag('Health', 'System health and monitoring endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get<number>('app.port', 3000);
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/${apiPrefix}/docs`);
}

bootstrap();
