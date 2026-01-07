# API Key Authentication Guide

## Overview

Some endpoints in the Library Management System require API key authentication using the `X-API-Key` header.

---

## Valid API Keys

The following API keys are accepted:

1. **`demo-api-key-12345`** (default from environment or hardcoded)
2. **`test-api-key`** (for testing)

You can also set a custom API key via environment variable:

```env
API_KEY=your-custom-api-key
```

---

## Protected Endpoints

The following endpoints require API key authentication:

### Books
- ✅ `POST /api/books` - Create a book
- ✅ `PATCH /api/books/:id` - Update a book
- ✅ `DELETE /api/books/:id` - Delete a book

### Public Endpoints (No API Key Required)

- ✅ `GET /api/books` - Get all books
- ✅ `GET /api/books/available` - Get available books
- ✅ `GET /api/books/:id` - Get book by ID

---

## Usage Examples

### Using curl

```bash
# Create a book (requires API key)
curl -X POST http://localhost:3000/api/books \
  -H "X-API-Key: demo-api-key-12345" \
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

# Update a book (requires API key)
curl -X PATCH http://localhost:3000/api/books/{id} \
  -H "X-API-Key: demo-api-key-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title"
  }'

# Delete a book (requires API key)
curl -X DELETE http://localhost:3000/api/books/{id} \
  -H "X-API-Key: demo-api-key-12345"

# Get all books (no API key required - public)
curl http://localhost:3000/api/books
```

### Using Postman

1. **Set Header:**
   - Key: `X-API-Key`
   - Value: `demo-api-key-12345`

2. **Or use Collection Variable:**
   - Create a collection variable: `api_key = demo-api-key-12345`
   - Use in header: `X-API-Key: {{api_key}}`

---

## Error Responses

### Missing API Key

**Request:**
```bash
POST /api/books
# No X-API-Key header
```

**Response:**
```json
{
  "statusCode": 401,
  "timestamp": "2026-01-06T09:05:41.923Z",
  "path": "/api/books",
  "method": "POST",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "API Key is required. Provide X-API-Key header.",
  "error": "Unauthorized"
}
```

### Invalid API Key

**Request:**
```bash
POST /api/books
Headers: X-API-Key: wrong-key
```

**Response:**
```json
{
  "statusCode": 401,
  "timestamp": "2026-01-06T09:05:41.923Z",
  "path": "/api/books",
  "method": "POST",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Invalid API Key",
  "error": "Unauthorized"
}
```

---

## Making Endpoints Public

If you want to remove API key requirement from an endpoint, use the `@Public()` decorator:

```typescript
@Post()
@Public() // This makes the endpoint public (no API key required)
create(@Body() createBookDto: CreateBookDto) {
  return this.booksService.create(createBookDto);
}
```

---

## Configuration

### Change API Key

1. **Via Environment Variable:**
   ```env
   API_KEY=your-new-api-key
   ```

2. **In Code:**
   Edit `src/common/guards/api-key.guard.ts`:
   ```typescript
   private readonly validApiKeys = [
     'your-new-api-key',
     'another-key',
   ];
   ```

---

## Security Notes

⚠️ **Important:**
- API keys are currently stored in code/environment variables
- For production, consider:
  - Using a secrets management service
  - Implementing proper authentication (JWT, OAuth)
  - Rate limiting
  - API key rotation
  - Storing keys in a secure database

---

## Quick Reference

**Valid API Keys:**
- `demo-api-key-12345`
- `test-api-key`

**Header Name:**
- `X-API-Key`

**Protected Endpoints:**
- POST, PATCH, DELETE operations on books

**Public Endpoints:**
- GET operations (read-only)

---

## Testing

Test the API key guard:

```bash
# Should work (with API key)
curl -X POST http://localhost:3000/api/books \
  -H "X-API-Key: demo-api-key-12345" \
  -H "Content-Type: application/json" \
  -d '{"isbn": "123", "title": "Test", ...}'

# Should fail (no API key)
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"isbn": "123", "title": "Test", ...}'

# Should fail (wrong API key)
curl -X POST http://localhost:3000/api/books \
  -H "X-API-Key: wrong-key" \
  -H "Content-Type: application/json" \
  -d '{"isbn": "123", "title": "Test", ...}'
```

---

**Remember:** Always include `X-API-Key: demo-api-key-12345` header for POST, PATCH, and DELETE requests! 🔑


