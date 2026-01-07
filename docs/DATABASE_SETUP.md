# Database Setup Guide

This guide will help you set up PostgreSQL database for the Library Management System.

## Prerequisites

1. **PostgreSQL** installed on your system
   - Download from: https://www.postgresql.org/download/
   - Or use Docker: `docker run --name postgres-library -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres`

2. **Node.js** and **npm** installed

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `@nestjs/typeorm` - NestJS TypeORM integration
- `typeorm` - TypeORM ORM
- `pg` - PostgreSQL driver
- `@types/pg` - TypeScript types for PostgreSQL

### 2. Create PostgreSQL Database

Connect to PostgreSQL and create the database:

```bash
# Using psql command line
psql -U postgres

# Then run:
CREATE DATABASE library_management;
\q
```

Or using SQL:
```sql
CREATE DATABASE library_management;
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=library_management

# Application Configuration
NODE_ENV=development
PORT=3000
```

**Important:** Update the database credentials to match your PostgreSQL setup.

### 4. Install dotenv (if not already installed)

```bash
npm install @nestjs/config
```

Then update `src/main.ts` to load environment variables.

### 5. Run the Application

```bash
# Development mode
npm run start:dev
```

The application will:
- Connect to PostgreSQL database
- Automatically create tables (if `synchronize: true` in development)
- Start the server on port 3000

## Database Schema

The following tables will be created automatically:

### `books` table
- `id` (UUID, Primary Key)
- `isbn` (VARCHAR, Unique)
- `title` (VARCHAR)
- `author` (VARCHAR)
- `publisher` (VARCHAR)
- `publishedYear` (INT)
- `genre` (VARCHAR)
- `totalCopies` (INT)
- `availableCopies` (INT)
- `description` (TEXT, nullable)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

### `members` table
- `id` (UUID, Primary Key)
- `membershipNumber` (VARCHAR, Unique)
- `firstName` (VARCHAR)
- `lastName` (VARCHAR)
- `email` (VARCHAR, Unique)
- `phone` (VARCHAR)
- `address` (TEXT)
- `membershipStatus` (ENUM: active, suspended, expired)
- `membershipStartDate` (TIMESTAMP)
- `membershipEndDate` (TIMESTAMP)
- `maxBooksAllowed` (INT)
- `currentBooksCount` (INT)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

### `loans` table
- `id` (UUID, Primary Key)
- `bookId` (UUID, Foreign Key to books)
- `memberId` (UUID, Foreign Key to members)
- `bookTitle` (VARCHAR)
- `memberName` (VARCHAR)
- `loanDate` (TIMESTAMP)
- `dueDate` (TIMESTAMP)
- `returnDate` (TIMESTAMP, nullable)
- `status` (ENUM: active, returned, overdue)
- `renewalCount` (INT)
- `fine` (DECIMAL)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

## Using Docker for PostgreSQL

If you prefer using Docker:

```bash
# Run PostgreSQL container
docker run --name postgres-library \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=library_management \
  -p 5432:5432 \
  -d postgres:latest

# Check if container is running
docker ps

# Connect to database
docker exec -it postgres-library psql -U postgres -d library_management
```

## Migration (Optional)

For production, it's recommended to use migrations instead of `synchronize: true`.

### Generate Migration

```bash
npm run migration:generate -- src/migrations/CreateInitialSchema
```

### Run Migrations

```bash
npm run migration:run
```

### Revert Migration

```bash
npm run migration:revert
```

## Troubleshooting

### Connection Error

**Error:** `Connection refused` or `ECONNREFUSED`

**Solution:**
- Ensure PostgreSQL is running: `pg_isready` or `systemctl status postgresql`
- Check if port 5432 is correct
- Verify database credentials in `.env`

### Authentication Failed

**Error:** `password authentication failed`

**Solution:**
- Verify PostgreSQL username and password
- Check `pg_hba.conf` for authentication settings
- Try resetting PostgreSQL password

### Database Does Not Exist

**Error:** `database "library_management" does not exist`

**Solution:**
- Create the database: `CREATE DATABASE library_management;`
- Or update `DB_NAME` in `.env` to an existing database

### Port Already in Use

**Error:** `Port 5432 is already in use`

**Solution:**
- Check if another PostgreSQL instance is running
- Change port in Docker or PostgreSQL config
- Update `DB_PORT` in `.env`

## Production Considerations

1. **Disable Synchronize**: Set `synchronize: false` in production
2. **Use Migrations**: Always use migrations in production
3. **Connection Pooling**: Configure connection pool settings
4. **SSL**: Enable SSL for database connections
5. **Backup**: Set up regular database backups
6. **Environment Variables**: Use secure secret management

## Verification

After setup, test the connection:

```bash
# Start the application
npm run start:dev

# Check logs for successful database connection
# You should see: "Database connection established"
```

Then test the API:
```bash
# Health check
curl http://localhost:3000/api/health

# Create a book
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "978-0-13-468599-1",
    "title": "Test Book",
    "author": "Test Author",
    "publisher": "Test Publisher",
    "publishedYear": 2024,
    "genre": "Technology",
    "totalCopies": 5
  }'
```

If successful, the database is properly configured! 🎉

