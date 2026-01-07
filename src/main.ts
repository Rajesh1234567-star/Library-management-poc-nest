import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Enable CORS
  app.enableCors();

  // Set global prefix
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
  📚 Library Management System API
  ================================
  Server running on: http://localhost:${port}
  API Base URL: http://localhost:${port}/api
  
  Available Endpoints:
  - Books:   http://localhost:${port}/api/books
  - Members: http://localhost:${port}/api/members
  - Loans:   http://localhost:${port}/api/loans
  - Health:  http://localhost:${port}/api/health
  - Demo:    http://localhost:${port}/api/demo
  
  Custom Features:
  ✅ Custom Pipes (UUID, Integer validation)
  ✅ Custom Middleware (Logging, Request ID)
  ✅ Custom Guards (API Key, Roles)
  ✅ Custom Decorators (Roles, Public, RequestId)
  ✅ Dynamic Providers (Database Config, Feature Flags)
  ✅ Error Handling (Exception Filters)
  `);
}

bootstrap();
