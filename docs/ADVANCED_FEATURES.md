# Advanced NestJS Features Documentation

This document explains all the custom features implemented in the Library Management System.

---

## Table of Contents

1. [Custom Pipes](#custom-pipes)
2. [Custom Middleware](#custom-middleware)
3. [Custom Guards](#custom-guards)
4. [Custom Decorators](#custom-decorators)
5. [Dynamic Providers](#dynamic-providers)
6. [Error Handling](#error-handling)
7. [Usage Examples](#usage-examples)

---

## Custom Pipes

Pipes transform or validate input data before it reaches the route handler.

### 1. ParseUUIDPipe

**Location:** `src/common/pipes/parse-uuid.pipe.ts`

**Purpose:** Validates that a parameter is a valid UUID format.

**Usage:**
```typescript
@Get(':id')
findOne(@Param('id', ParseUUIDPipe) id: string) {
  return this.service.findOne(id);
}
```

**Example Request:**
```bash
# Valid UUID
GET /api/books/550e8400-e29b-41d4-a716-446655440000

# Invalid UUID (will throw BadRequestException)
GET /api/books/invalid-id
```

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Validation failed: id must be a valid UUID",
  "error": "Bad Request"
}
```

### 2. ParseIntSafePipe

**Location:** `src/common/pipes/parse-int-safe.pipe.ts`

**Purpose:** Safely parses and validates integer values with optional min/max constraints.

**Usage:**
```typescript
// Basic usage
@Get()
findAll(@Query('page', ParseIntSafePipe) page: number) {
  return this.service.findAll(page);
}

// With min/max constraints
@Get()
findAll(
  @Query('page', new ParseIntSafePipe(1, 100)) page: number,
  @Query('limit', new ParseIntSafePipe(1, 50)) limit: number,
) {
  return this.service.findAll(page, limit);
}
```

**Example Request:**
```bash
# Valid integer
GET /api/books?page=1&limit=10

# Invalid (will throw BadRequestException)
GET /api/books?page=abc
GET /api/books?page=0  # If min is 1
GET /api/books?page=200  # If max is 100
```

---

## Custom Middleware

Middleware executes before the route handler and can modify requests/responses.

### 1. LoggingMiddleware

**Location:** `src/common/middleware/logging.middleware.ts`

**Purpose:** Logs all HTTP requests with method, URL, status code, duration, and response size.

**Features:**
- Logs request start (method, URL, IP, user agent)
- Logs response finish (status code, duration, content length)
- Different log levels for errors (status >= 400)

**Output Example:**
```
[HTTP] GET /api/books - 127.0.0.1 - Mozilla/5.0...
[HTTP] GET /api/books 200 45ms - 1024 bytes
```

### 2. RequestIdMiddleware

**Location:** `src/common/middleware/request-id.middleware.ts`

**Purpose:** Adds a unique request ID to each request for tracing.

**Features:**
- Generates UUID if not provided in `X-Request-ID` header
- Adds request ID to request object (`req.requestId`)
- Adds request ID to response headers (`X-Request-ID`)

**Usage:**
```typescript
// Access in controller
@Get()
findAll(@RequestId() requestId: string) {
  return { requestId, data: [] };
}
```

**Example:**
```bash
# Request
GET /api/books
Headers: X-Request-ID: custom-id-123

# Response
Headers: X-Request-ID: custom-id-123
```

---

## Custom Guards

Guards determine whether a request should be handled by the route handler.

### 1. ApiKeyGuard

**Location:** `src/common/guards/api-key.guard.ts`

**Purpose:** Validates API key from `X-API-Key` header.

**Usage:**
```typescript
@Post()
@UseGuards(ApiKeyGuard)
create(@Body() dto: CreateDto) {
  return this.service.create(dto);
}
```

**Valid API Keys:**
- `demo-api-key-12345` (default from .env)
- `test-api-key`

**Example Request:**
```bash
# Valid
POST /api/books
Headers: X-API-Key: demo-api-key-12345

# Invalid (will throw UnauthorizedException)
POST /api/books
Headers: X-API-Key: wrong-key
```

**Error Response:**
```json
{
  "statusCode": 401,
  "message": "Invalid API Key",
  "error": "Unauthorized"
}
```

### 2. RolesGuard

**Location:** `src/common/guards/roles.guard.ts`

**Purpose:** Role-based access control.

**Usage:**
```typescript
@Get()
@UseGuards(RolesGuard)
@Roles('admin', 'librarian')
findAll() {
  return this.service.findAll();
}
```

**How it works:**
- Checks `X-User-Role` header (or defaults to 'guest')
- Compares with roles specified in `@Roles()` decorator
- Allows access if user role matches any required role

**Example Request:**
```bash
# Allowed
GET /api/books
Headers: X-User-Role: admin

# Denied (will throw ForbiddenException)
GET /api/books
Headers: X-User-Role: guest
```

---

## Custom Decorators

Decorators add metadata to classes, methods, or parameters.

### 1. @Roles()

**Location:** `src/common/decorators/roles.decorator.ts`

**Purpose:** Specifies required roles for a route (used with RolesGuard).

**Usage:**
```typescript
@Get()
@UseGuards(RolesGuard)
@Roles('admin', 'librarian')
findAll() {
  return this.service.findAll();
}
```

### 2. @Public()

**Location:** `src/common/decorators/public.decorator.ts`

**Purpose:** Marks a route as public (skip authentication).

**Usage:**
```typescript
@Get()
@Public()
findAll() {
  return this.service.findAll();
}
```

### 3. @RequestId()

**Location:** `src/common/decorators/request-id.decorator.ts`

**Purpose:** Extracts request ID from request object.

**Usage:**
```typescript
@Get()
findAll(@RequestId() requestId: string) {
  return {
    requestId,
    data: this.service.findAll(),
  };
}
```

### 4. @CurrentUser()

**Location:** `src/common/decorators/current-user.decorator.ts`

**Purpose:** Extracts current user from request object.

**Usage:**
```typescript
@Get()
findAll(@CurrentUser() user: any) {
  return this.service.findAllForUser(user);
}
```

---

## Dynamic Providers

Providers that are created dynamically based on configuration.

### 1. DatabaseConfigProvider

**Location:** `src/common/providers/database-config.provider.ts`

**Purpose:** Provides database configuration as an injectable service.

**Usage:**
```typescript
import { Inject } from '@nestjs/common';
import { DATABASE_CONFIG, DatabaseConfig } from '../common';

constructor(
  @Inject(DATABASE_CONFIG) private dbConfig: DatabaseConfig,
) {
  console.log('Database host:', this.dbConfig.host);
}
```

**Interface:**
```typescript
interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
}
```

### 2. FeatureFlagsProvider

**Location:** `src/common/providers/feature-flags.provider.ts`

**Purpose:** Provides feature flags configuration.

**Usage:**
```typescript
import { Inject } from '@nestjs/common';
import { FEATURE_FLAGS, FeatureFlags } from '../common';

constructor(
  @Inject(FEATURE_FLAGS) private flags: FeatureFlags,
) {
  if (this.flags.enableApiKeyAuth) {
    // Enable API key authentication
  }
}
```

**Interface:**
```typescript
interface FeatureFlags {
  enableApiKeyAuth: boolean;
  enableRateLimiting: boolean;
  enableRequestLogging: boolean;
  enableMetrics: boolean;
}
```

**Environment Variables:**
```env
ENABLE_API_KEY_AUTH=true
ENABLE_RATE_LIMITING=false
ENABLE_REQUEST_LOGGING=true
ENABLE_METRICS=false
```

---

## Error Handling

Exception filters catch and format errors consistently.

### 1. HttpExceptionFilter

**Location:** `src/common/filters/http-exception.filter.ts`

**Purpose:** Catches HTTP exceptions and formats error responses.

**Features:**
- Consistent error response format
- Includes request metadata (method, URL, request ID)
- Logs errors with stack traces
- Different handling for different error types

**Error Response Format:**
```json
{
  "statusCode": 404,
  "timestamp": "2024-01-02T12:00:00.000Z",
  "path": "/api/books/invalid-id",
  "method": "GET",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Book with ID invalid-id not found",
  "error": "Not Found"
}
```

### 2. AllExceptionsFilter

**Location:** `src/common/filters/all-exceptions.filter.ts`

**Purpose:** Catches all exceptions (including non-HTTP exceptions).

**Features:**
- Catches unexpected errors
- Provides consistent error format
- Includes stack trace in development mode
- Logs all errors

**Error Response Format:**
```json
{
  "statusCode": 500,
  "timestamp": "2024-01-02T12:00:00.000Z",
  "path": "/api/books",
  "method": "GET",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Internal server error",
  "error": "InternalServerError",
  "stack": "Error: ..." // Only in development
}
```

---

## Usage Examples

### Demo Endpoints

All features are demonstrated in the Demo Controller: `/api/demo`

#### 1. Test UUID Pipe
```bash
# Valid UUID
GET /api/demo/uuid/550e8400-e29b-41d4-a716-446655440000

# Invalid UUID
GET /api/demo/uuid/invalid
```

#### 2. Test Integer Pipe
```bash
# Valid integers
GET /api/demo/int?page=1&limit=10

# Invalid (out of range)
GET /api/demo/int?page=0&limit=100
```

#### 3. Test Request ID Decorator
```bash
GET /api/demo/request-id
# Response includes requestId
```

#### 4. Test API Key Guard
```bash
# Valid API key
POST /api/demo/api-key
Headers: X-API-Key: demo-api-key-12345
Body: { "test": "data" }

# Invalid API key
POST /api/demo/api-key
Headers: X-API-Key: wrong-key
```

#### 5. Test Roles Guard
```bash
# Allowed (admin role)
GET /api/demo/roles
Headers: X-User-Role: admin

# Denied (guest role)
GET /api/demo/roles
Headers: X-User-Role: guest
```

#### 6. Test Error Handling
```bash
# Different error types
GET /api/demo/error/notfound
GET /api/demo/error/badrequest
GET /api/demo/error/conflict
GET /api/demo/error/server
```

#### 7. Combined Features
```bash
GET /api/demo/combined/550e8400-e29b-41d4-a716-446655440000?page=1
# Uses UUID pipe, integer pipe, and request ID decorator
```

---

## Integration in App Module

All features are integrated in `app.module.ts`:

```typescript
@Module({
  providers: [
    // Global Exception Filters
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // Global Interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // Dynamic Providers
    databaseConfigProvider,
    featureFlagsProvider,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware, LoggingMiddleware)
      .forRoutes('*');
  }
}
```

---

## Testing with Postman

### 1. Test Custom Pipes

**UUID Validation:**
```
GET http://localhost:3000/api/demo/uuid/550e8400-e29b-41d4-a716-446655440000
```

**Integer Validation:**
```
GET http://localhost:3000/api/demo/int?page=1&limit=10
```

### 2. Test Custom Guards

**API Key Guard:**
```
POST http://localhost:3000/api/demo/api-key
Headers:
  X-API-Key: demo-api-key-12345
Body: { "test": "data" }
```

**Roles Guard:**
```
GET http://localhost:3000/api/demo/roles
Headers:
  X-User-Role: admin
```

### 3. Test Custom Decorators

**Request ID:**
```
GET http://localhost:3000/api/demo/request-id
Headers:
  X-Request-ID: custom-id-123
```

### 4. Test Error Handling

```
GET http://localhost:3000/api/demo/error/notfound
```

---

## Best Practices

### 1. Pipes
- Use for validation and transformation
- Keep pipes focused on single responsibility
- Provide clear error messages

### 2. Middleware
- Use for cross-cutting concerns (logging, request ID)
- Keep middleware lightweight
- Apply globally or to specific routes

### 3. Guards
- Use for authentication and authorization
- Combine with decorators for metadata
- Provide clear error messages

### 4. Decorators
- Use for adding metadata
- Keep decorators simple
- Document usage clearly

### 5. Providers
- Use for configuration and feature flags
- Make providers injectable
- Use interfaces for type safety

### 6. Error Handling
- Use exception filters for consistent error responses
- Log errors appropriately
- Don't expose sensitive information in production

---

## Summary

All custom features are:
- ✅ **Custom Pipes**: UUID and Integer validation
- ✅ **Custom Middleware**: Logging and Request ID
- ✅ **Custom Guards**: API Key and Roles
- ✅ **Custom Decorators**: Roles, Public, RequestId, CurrentUser
- ✅ **Dynamic Providers**: Database Config and Feature Flags
- ✅ **Error Handling**: HTTP and All Exceptions filters

All features are integrated and ready to use! 🚀

