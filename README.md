# Library Management System API

A microservices-based library management system built with NestJS.

## Features

- **Books Management**: CRUD operations for managing book catalog
- **Members Management**: Register and manage library members
- **Loans Management**: Handle book borrowing, returns, and renewals
- **Validation**: Request validation using class-validator
- **Fine Calculation**: Automatic fine calculation for overdue books

## Installation

```bash
npm install
```

## Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start
```

## API Endpoints

Base URL: `http://localhost:3000/api`

### Books

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/books` | Get all books (supports `?search=query`) |
| GET | `/books/available` | Get available books |
| GET | `/books/:id` | Get book by ID |
| POST | `/books` | Create a new book |
| PATCH | `/books/:id` | Update a book |
| DELETE | `/books/:id` | Delete a book |

### Members

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/members` | Get all members (supports `?search=query`) |
| GET | `/members/active` | Get active members |
| GET | `/members/:id` | Get member by ID |
| POST | `/members` | Register a new member |
| PATCH | `/members/:id` | Update member details |
| PATCH | `/members/:id/renew` | Renew membership (`?months=N`) |
| DELETE | `/members/:id` | Delete a member |

### Loans

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/loans` | Get all loans |
| GET | `/loans/active` | Get active loans |
| GET | `/loans/overdue` | Get overdue loans |
| GET | `/loans/statistics` | Get loan statistics |
| GET | `/loans/member/:memberId` | Get member's loan history |
| GET | `/loans/book/:bookId` | Get book's loan history |
| GET | `/loans/:id` | Get loan by ID |
| POST | `/loans` | Borrow a book |
| POST | `/loans/return` | Return a book |
| PATCH | `/loans/:id/renew` | Renew a loan (`?days=N`) |

## Example Requests

### Create a Book

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "978-0-13-468599-1",
    "title": "The Pragmatic Programmer",
    "author": "David Thomas, Andrew Hunt",
    "publisher": "Addison-Wesley",
    "publishedYear": 2019,
    "genre": "Technology",
    "totalCopies": 5,
    "description": "Your journey to mastery"
  }'
```

### Register a Member

```bash
curl -X POST http://localhost:3000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1-555-123-4567",
    "address": "123 Library Lane, Booktown"
  }'
```

### Borrow a Book

```bash
curl -X POST http://localhost:3000/api/loans \
  -H "Content-Type: application/json" \
  -d '{
    "bookId": "<book-uuid>",
    "memberId": "<member-uuid>",
    "loanDays": 14
  }'
```

### Return a Book

```bash
curl -X POST http://localhost:3000/api/loans/return \
  -H "Content-Type: application/json" \
  -d '{
    "loanId": "<loan-uuid>",
    "finePaid": 0
  }'
```

## Project Structure

```
src/
├── modules/
│   ├── books/
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── books.controller.ts
│   │   ├── books.module.ts
│   │   └── books.service.ts
│   ├── members/
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── members.controller.ts
│   │   ├── members.module.ts
│   │   └── members.service.ts
│   └── loans/
│       ├── dto/
│       ├── entities/
│       ├── loans.controller.ts
│       ├── loans.module.ts
│       └── loans.service.ts
├── app.controller.ts
├── app.module.ts
├── app.service.ts
└── main.ts
```

## Business Rules

- Members can borrow up to 5 books by default (configurable)
- Default loan period is 14 days
- Maximum 2 renewals per loan
- $0.50 fine per day for overdue books
- Cannot delete books or members with active loans
- Cannot renew overdue loans
