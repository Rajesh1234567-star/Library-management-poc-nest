"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    app.enableCors();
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
//# sourceMappingURL=main.js.map