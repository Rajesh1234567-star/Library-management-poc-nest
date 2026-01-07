# Project Creation Guide

This document explains in detail how the Library Management System was created from scratch, including all commands and steps.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Project Setup](#initial-project-setup)
3. [Project Structure Creation](#project-structure-creation)
4. [Installing Dependencies](#installing-dependencies)
5. [Creating Modules](#creating-modules)
6. [Database Integration](#database-integration)
7. [Configuration Files](#configuration-files)
8. [Complete Command Reference](#complete-command-reference)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **TypeScript** (installed globally or via project)
- **PostgreSQL** (for database, optional initially)

### Verify Installation

```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check if NestJS CLI is available (optional)
nest --version
```

---

## Initial Project Setup

### Step 1: Install NestJS CLI (Global)

```bash
npm install -g @nestjs/cli
```

This installs the NestJS CLI globally, allowing you to use the `nest` command anywhere.

### Step 2: Create New NestJS Project

```bash
# Create a new NestJS project
nest new library_management

# Or with specific package manager
nest new library_management --package-manager npm

# Navigate into the project
cd library_management
```

**What this does:**
- Creates a new directory `library_management`
- Sets up the basic NestJS project structure
- Installs all initial dependencies
- Creates TypeScript configuration files
- Sets up basic app module, controller, and service

### Step 3: Verify Project Structure

```bash
# View project structure
tree -L 2

# Or on macOS
find . -maxdepth 2 -type f -name "*.ts" | head -10
```

**Initial Structure Created:**
```
library_management/
├── src/
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── test/
├── .eslintrc.js
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```

---

## Installing Dependencies

### Step 4: Install Core Dependencies

```bash
# Core NestJS packages (usually already installed)
npm install @nestjs/common @nestjs/core @nestjs/platform-express

# Validation and transformation
npm install class-validator class-transformer

# UUID generation
npm install uuid

# Mapped types for DTOs
npm install @nestjs/mapped-types
```

### Step 5: Install Development Dependencies

```bash
# TypeScript types
npm install --save-dev @types/node @types/uuid @types/express

# TypeScript and NestJS CLI (usually pre-installed)
npm install --save-dev typescript @nestjs/cli @nestjs/schematics
```

### Step 6: Install Database Dependencies (Later Added)

```bash
# TypeORM and PostgreSQL
npm install @nestjs/typeorm @nestjs/config typeorm pg

# TypeScript types for PostgreSQL
npm install --save-dev @types/pg
```

---

## Project Structure Creation

### Step 7: Create Module Structure

NestJS uses a modular architecture. Create modules for each feature:

```bash
# Generate Books module
nest generate module modules/books
nest generate controller modules/books
nest generate service modules/books

# Generate Members module
nest generate module modules/members
nest generate controller modules/members
nest generate service modules/members

# Generate Loans module
nest generate module modules/loans
nest generate controller modules/loans
nest generate service modules/loans
```

**Alternative: Manual Creation**

If you prefer to create files manually:

```bash
# Create directory structure
mkdir -p src/modules/books/{dto,entities}
mkdir -p src/modules/members/{dto,entities}
mkdir -p src/modules/loans/{dto,entities}
mkdir -p src/config
```

---

## Creating Modules

### Step 8: Create Book Entity

**File: `src/modules/books/entities/book.entity.ts`**

```bash
# Create the file
touch src/modules/books/entities/book.entity.ts
```

**Content (Initial - In-Memory Version):**
```typescript
export class Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publishedYear: number;
  genre: string;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Book>) {
    Object.assign(this, partial);
    this.createdAt = this.createdAt || new Date();
    this.updatedAt = new Date();
  }
}
```

**Content (Final - TypeORM Version):**
```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('books')
@Index(['isbn'], { unique: true })
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 17, unique: true })
  isbn: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  // ... other columns
}
```

### Step 9: Create DTOs (Data Transfer Objects)

**File: `src/modules/books/dto/create-book.dto.ts`**

```bash
touch src/modules/books/dto/create-book.dto.ts
```

**Content:**
```typescript
import { IsString, IsNumber, IsOptional, Min, Max, IsNotEmpty, Length } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @Length(10, 17)
  isbn: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  // ... other fields with validation
}
```

**File: `src/modules/books/dto/update-book.dto.ts`**

```bash
touch src/modules/books/dto/update-book.dto.ts
```

**Content:**
```typescript
import { PartialType } from '@nestjs/mapped-types';
import { CreateBookDto } from './create-book.dto';

export class UpdateBookDto extends PartialType(CreateBookDto) {}
```

### Step 10: Create Service

**File: `src/modules/books/books.service.ts`**

**Initial Version (In-Memory):**
```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  private books: Map<string, Book> = new Map();

  create(createBookDto: CreateBookDto): Book {
    // Implementation
  }
  
  // ... other methods
}
```

**Final Version (TypeORM):**
```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
  ) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    // Implementation using repository
  }
  
  // ... other methods
}
```

### Step 11: Create Controller

**File: `src/modules/books/books.controller.ts`**

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  // ... other endpoints
}
```

### Step 12: Update Module

**File: `src/modules/books/books.module.ts`**

**Initial Version:**
```typescript
import { Module } from '@nestjs/common';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';

@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
```

**Final Version (With TypeORM):**
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { Book } from './entities/book.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Book])],
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
```

**Repeat Steps 8-12 for Members and Loans modules**

---

## Database Integration

### Step 13: Install Database Dependencies

```bash
npm install @nestjs/typeorm @nestjs/config typeorm pg
npm install --save-dev @types/pg
```

### Step 14: Create TypeORM Configuration

**File: `src/config/typeorm.config.ts`**

```bash
mkdir -p src/config
touch src/config/typeorm.config.ts
```

**Content:**
```typescript
import { DataSource, DataSourceOptions } from 'typeorm';
import { Book } from '../modules/books/entities/book.entity';
import { Member } from '../modules/members/entities/member.entity';
import { Loan } from '../modules/loans/entities/loan.entity';

export const typeOrmConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_NAME || 'library_management',
  entities: [Book, Member, Loan],
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'migrations',
};

export default new DataSource(typeOrmConfig);
```

### Step 15: Update App Module

**File: `src/app.module.ts`**

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BooksModule } from './modules/books/books.module';
import { MembersModule } from './modules/members/members.module';
import { LoansModule } from './modules/loans/loans.module';
import { Book } from './modules/books/entities/book.entity';
import { Member } from './modules/members/entities/member.entity';
import { Loan } from './modules/loans/entities/loan.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD') || undefined,
        database: configService.get('DB_NAME', 'library_management'),
        entities: [Book, Member, Loan],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    BooksModule,
    MembersModule,
    LoansModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

### Step 16: Update Main.ts

**File: `src/main.ts`**

```typescript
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
  `);
}

bootstrap();
```

---

## Configuration Files

### Step 17: Create Environment File

```bash
# Create .env file
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management
NODE_ENV=development
PORT=3000
EOF
```

### Step 18: Update Package.json Scripts

**File: `package.json`**

```json
{
  "scripts": {
    "build": "nest build",
    "start": "node dist/main.js",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "lint": "eslint \"src/**/*.{ts,js}\" --fix",
    "typeorm": "typeorm-ts-node-commonjs",
    "migration:generate": "npm run typeorm -- migration:generate -d src/config/typeorm.config.ts",
    "migration:run": "npm run typeorm -- migration:run -d src/config/typeorm.config.ts",
    "migration:revert": "npm run typeorm -- migration:revert -d src/config/typeorm.config.ts"
  }
}
```

---

## Complete Command Reference

### Full Project Creation Sequence

```bash
# 1. Install NestJS CLI globally
npm install -g @nestjs/cli

# 2. Create new project
nest new library_management
cd library_management

# 3. Install additional dependencies
npm install class-validator class-transformer uuid @nestjs/mapped-types

# 4. Install dev dependencies
npm install --save-dev @types/uuid @types/node

# 5. Generate modules (or create manually)
nest generate module modules/books
nest generate controller modules/books
nest generate service modules/books

nest generate module modules/members
nest generate controller modules/members
nest generate service modules/members

nest generate module modules/loans
nest generate controller modules/loans
nest generate service modules/loans

# 6. Create directory structure for DTOs and entities
mkdir -p src/modules/books/{dto,entities}
mkdir -p src/modules/members/{dto,entities}
mkdir -p src/modules/loans/{dto,entities}
mkdir -p src/config

# 7. Install database dependencies
npm install @nestjs/typeorm @nestjs/config typeorm pg
npm install --save-dev @types/pg

# 8. Create .env file
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management
NODE_ENV=development
PORT=3000
EOF

# 9. Set up PostgreSQL database
# Using Docker:
docker run --name postgres-library \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=library_management \
  -p 5432:5432 -d postgres:latest

# Or using local PostgreSQL:
psql -U postgres -c "CREATE DATABASE library_management;"

# 10. Start the development server
npm run start:dev
```

---

## File Creation Commands

### Create All Entity Files

```bash
# Books
touch src/modules/books/entities/book.entity.ts

# Members
touch src/modules/members/entities/member.entity.ts

# Loans
touch src/modules/loans/entities/loan.entity.ts
```

### Create All DTO Files

```bash
# Books DTOs
touch src/modules/books/dto/create-book.dto.ts
touch src/modules/books/dto/update-book.dto.ts

# Members DTOs
touch src/modules/members/dto/create-member.dto.ts
touch src/modules/members/dto/update-member.dto.ts

# Loans DTOs
touch src/modules/loans/dto/create-loan.dto.ts
touch src/modules/loans/dto/return-loan.dto.ts
```

### Create Configuration Files

```bash
touch src/config/typeorm.config.ts
touch .env
touch .gitignore
```

---

## Development Workflow

### Running the Application

```bash
# Development mode (with hot reload)
npm run start:dev

# Production build
npm run build
npm run start

# Debug mode
npm run start:debug
```

### Testing the API

```bash
# Health check
curl http://localhost:3000/api/health

# Get all books
curl http://localhost:3000/api/books

# Create a book
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "978-0-13-468599-1",
    "title": "The Pragmatic Programmer",
    "author": "David Thomas, Andrew Hunt",
    "publisher": "Addison-Wesley",
    "publishedYear": 2019,
    "genre": "Technology",
    "totalCopies": 5
  }'
```

---

## Project Evolution

### Phase 1: Initial Setup (In-Memory)
- Basic NestJS project structure
- Three modules: Books, Members, Loans
- In-memory storage using `Map` data structures
- Basic CRUD operations

### Phase 2: Database Integration
- Added TypeORM and PostgreSQL
- Converted entities to TypeORM entities
- Updated services to use repositories
- Added database configuration
- Environment variable support

### Phase 3: Enhancements
- Validation with class-validator
- Error handling
- Business logic implementation
- API documentation

---

## Key Concepts

### 1. Module Structure
Each feature module contains:
- **Entity**: Database model
- **DTO**: Data Transfer Object for validation
- **Service**: Business logic
- **Controller**: HTTP endpoints
- **Module**: Module definition

### 2. Dependency Injection
NestJS uses dependency injection:
```typescript
constructor(
  @InjectRepository(Book)
  private readonly bookRepository: Repository<Book>,
) {}
```

### 3. Decorators
- `@Controller()`: Defines a controller
- `@Injectable()`: Marks a class as injectable
- `@Entity()`: Marks a class as a database entity
- `@Column()`: Defines a database column
- `@Get()`, `@Post()`, etc.: HTTP method decorators

### 4. Validation
- `class-validator`: Runtime validation
- `ValidationPipe`: Global validation
- DTOs: Define validation rules

---

## Troubleshooting

### Common Issues

1. **Module not found**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **TypeScript errors**
   ```bash
   # Rebuild TypeScript
   npm run build
   ```

3. **Database connection errors**
   - Check PostgreSQL is running
   - Verify .env file exists and has correct credentials
   - Check database exists

4. **Port already in use**
   ```bash
   # Change PORT in .env file
   PORT=3001
   ```

---

## Summary

This project was created using:

1. **NestJS CLI** for initial scaffolding
2. **Manual file creation** for entities, DTOs, and services
3. **TypeORM** for database integration
4. **PostgreSQL** as the database
5. **class-validator** for input validation
6. **Environment variables** for configuration

The project follows NestJS best practices:
- Modular architecture
- Dependency injection
- Separation of concerns
- Type safety with TypeScript
- Database abstraction with TypeORM

---

For more details, refer to:
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

