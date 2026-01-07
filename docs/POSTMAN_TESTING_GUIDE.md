# Postman Testing Guide

Complete guide for testing the Library Management System API using Postman.

---

## Prerequisites

1. **Start the Application**
   ```bash
   npm run start:dev
   ```
   The server will start on `http://localhost:3000`

2. **Install Postman** (if not already installed)
   - Download from: https://www.postman.com/downloads/

---

## Postman Setup

### 1. Create a New Environment (Optional but Recommended)

1. Click **Environments** → **+** (Create new)
2. Name: `Library Management Local`
3. Add variables:
   - `base_url`: `http://localhost:3000`
   - `api_base`: `{{base_url}}/api`
4. Save and select this environment

### 2. Create a Collection

1. Click **Collections** → **+** (New Collection)
2. Name: `Library Management API`
3. Add folders:
   - `Books`
   - `Members`
   - `Loans`
   - `Health`

---

## API Endpoints Testing Guide

## 📚 Books Endpoints

### 1. Create a Book

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/books`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "isbn": "978-0-13-468599-1",
    "title": "The Pragmatic Programmer",
    "author": "David Thomas, Andrew Hunt",
    "publisher": "Addison-Wesley",
    "publishedYear": 2019,
    "genre": "Technology",
    "totalCopies": 5,
    "description": "Your journey to mastery"
  }
  ```

**Expected Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "isbn": "978-0-13-468599-1",
  "title": "The Pragmatic Programmer",
  "author": "David Thomas, Andrew Hunt",
  "publisher": "Addison-Wesley",
  "publishedYear": 2019,
  "genre": "Technology",
  "totalCopies": 5,
  "availableCopies": 5,
  "description": "Your journey to mastery",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**💡 Tip:** Save the `id` from the response - you'll need it for other operations!

---

### 2. Get All Books

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/books`

**Expected Response (200 OK):**
```json
[
  {
    "id": "...",
    "isbn": "...",
    "title": "...",
    ...
  }
]
```

---

### 3. Search Books

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/books?search=pragmatic`

**Expected Response (200 OK):**
Array of books matching the search term in title, author, or genre.

---

### 4. Get Available Books

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/books/available`

**Expected Response (200 OK):**
Array of books where `availableCopies > 0`.

---

### 5. Get Book by ID

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/books/{book-id}`

**Replace `{book-id}` with actual book ID from previous create response.**

**Expected Response (200 OK):**
```json
{
  "id": "...",
  "isbn": "...",
  "title": "...",
  ...
}
```

**Error Response (404 Not Found):**
```json
{
  "statusCode": 404,
  "message": "Book with ID {id} not found",
  "error": "Not Found"
}
```

---

### 6. Update a Book

**Request:**
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/books/{book-id}`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "title": "The Pragmatic Programmer: Updated Edition",
    "totalCopies": 10
  }
  ```

**Expected Response (200 OK):**
Updated book object.

**Note:** You can update any field. Only include fields you want to change.

---

### 7. Delete a Book

**Request:**
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/books/{book-id}`

**Expected Response (204 No Content):**
Empty response body.

**Error Response (409 Conflict):**
```json
{
  "statusCode": 409,
  "message": "Cannot delete book with active loans",
  "error": "Conflict"
}
```

---

## 👥 Members Endpoints

### 1. Register a Member

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/members`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1-555-123-4567",
    "address": "123 Library Lane, Booktown"
  }
  ```

**Optional Fields:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.smith@example.com",
  "phone": "+1-555-987-6543",
  "address": "456 Book Street, Readville",
  "membershipEndDate": "2025-12-31T00:00:00.000Z",
  "maxBooksAllowed": 10
}
```

**Expected Response (201 Created):**
```json
{
  "id": "member-uuid-here",
  "membershipNumber": "LIB1001",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1-555-123-4567",
  "address": "123 Library Lane, Booktown",
  "membershipStatus": "active",
  "membershipStartDate": "2024-01-15T10:30:00.000Z",
  "membershipEndDate": "2025-01-15T10:30:00.000Z",
  "maxBooksAllowed": 5,
  "currentBooksCount": 0,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**💡 Tip:** Save the `id` and `membershipNumber` from the response!

---

### 2. Get All Members

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/members`

**Expected Response (200 OK):**
Array of all members.

---

### 3. Search Members

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/members?search=john`

**Expected Response (200 OK):**
Array of members matching search in name, email, or membership number.

---

### 4. Get Active Members

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/members/active`

**Expected Response (200 OK):**
Array of members with `membershipStatus: "active"`.

---

### 5. Get Member by ID

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/members/{member-id}`

**Expected Response (200 OK):**
Member object.

---

### 6. Update Member

**Request:**
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/members/{member-id}`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "phone": "+1-555-999-8888",
    "address": "789 New Address Street"
  }
  ```

**Expected Response (200 OK):**
Updated member object.

---

### 7. Renew Membership

**Request:**
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/members/{member-id}/renew?months=12`

**Query Parameters:**
- `months`: Number of months to extend (default: 12)

**Expected Response (200 OK):**
Member object with updated `membershipEndDate` and `membershipStatus: "active"`.

---

### 8. Delete a Member

**Request:**
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/members/{member-id}`

**Expected Response (204 No Content):**
Empty response body.

**Error Response (409 Conflict):**
```json
{
  "statusCode": 409,
  "message": "Cannot delete member with active loans",
  "error": "Conflict"
}
```

---

## 📖 Loans Endpoints

### 1. Borrow a Book (Create Loan)

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/loans`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "bookId": "book-uuid-from-create-response",
    "memberId": "member-uuid-from-create-response",
    "loanDays": 14
  }
  ```

**Note:** `loanDays` is optional (default: 14 days, max: 60 days).

**Expected Response (201 Created):**
```json
{
  "id": "loan-uuid-here",
  "bookId": "book-uuid",
  "memberId": "member-uuid",
  "bookTitle": "The Pragmatic Programmer",
  "memberName": "John Doe",
  "loanDate": "2024-01-15T10:30:00.000Z",
  "dueDate": "2024-01-29T10:30:00.000Z",
  "status": "active",
  "renewalCount": 0,
  "fine": 0,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Error Responses:**

**409 Conflict - Book not available:**
```json
{
  "statusCode": 409,
  "message": "Book \"The Pragmatic Programmer\" is not available for loan",
  "error": "Conflict"
}
```

**409 Conflict - Member cannot borrow:**
```json
{
  "statusCode": 409,
  "message": "Member \"John Doe\" cannot borrow books. Status: expired, Books: 0/5",
  "error": "Conflict"
}
```

**409 Conflict - Duplicate loan:**
```json
{
  "statusCode": 409,
  "message": "Member already has an active loan for this book",
  "error": "Conflict"
}
```

---

### 2. Get All Loans

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans`

**Expected Response (200 OK):**
Array of all loans (active and returned).

---

### 3. Get Active Loans

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/active`

**Expected Response (200 OK):**
Array of loans with `status: "active"`.

---

### 4. Get Overdue Loans

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/overdue`

**Expected Response (200 OK):**
Array of active loans where `dueDate < current date`.

---

### 5. Get Loan Statistics

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/statistics`

**Expected Response (200 OK):**
```json
{
  "totalLoans": 25,
  "activeLoans": 10,
  "overdueLoans": 2,
  "returnedLoans": 15,
  "totalFinesCollected": 12.50
}
```

---

### 6. Get Member's Loan History

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/member/{member-id}`

**Expected Response (200 OK):**
Array of all loans for the specified member.

---

### 7. Get Book's Loan History

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/book/{book-id}`

**Expected Response (200 OK):**
Array of all loans for the specified book.

---

### 8. Get Loan by ID

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/loans/{loan-id}`

**Expected Response (200 OK):**
Loan object.

---

### 9. Return a Book

**Request:**
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/loans/return`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "loanId": "loan-uuid-from-borrow-response",
    "finePaid": 0
  }
  ```

**For overdue books with fines:**
```json
{
  "loanId": "loan-uuid",
  "finePaid": 2.50
}
```

**Expected Response (200 OK):**
```json
{
  "id": "loan-uuid",
  "bookId": "book-uuid",
  "memberId": "member-uuid",
  "bookTitle": "The Pragmatic Programmer",
  "memberName": "John Doe",
  "loanDate": "2024-01-15T10:30:00.000Z",
  "dueDate": "2024-01-29T10:30:00.000Z",
  "returnDate": "2024-01-20T10:30:00.000Z",
  "status": "returned",
  "renewalCount": 0,
  "fine": 0,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-20T10:30:00.000Z"
}
```

**Error Responses:**

**400 Bad Request - Already returned:**
```json
{
  "statusCode": 400,
  "message": "Book has already been returned",
  "error": "Bad Request"
}
```

**400 Bad Request - Insufficient fine payment:**
```json
{
  "statusCode": 400,
  "message": "Outstanding fine of $2.50 must be paid. Received: $2.00",
  "error": "Bad Request"
}
```

---

### 10. Renew a Loan

**Request:**
- **Method:** `PATCH`
- **URL:** `http://localhost:3000/api/loans/{loan-id}/renew?days=14`

**Query Parameters:**
- `days`: Number of days to extend (default: 14)

**Expected Response (200 OK):**
Loan object with updated `dueDate` and incremented `renewalCount`.

**Error Responses:**

**400 Bad Request - Not active:**
```json
{
  "statusCode": 400,
  "message": "Only active loans can be renewed",
  "error": "Bad Request"
}
```

**409 Conflict - Max renewals reached:**
```json
{
  "statusCode": 409,
  "message": "Maximum renewals (2) reached for this loan",
  "error": "Conflict"
}
```

**400 Bad Request - Overdue loan:**
```json
{
  "statusCode": 400,
  "message": "Cannot renew an overdue loan. Please return and pay fines first.",
  "error": "Bad Request"
}
```

---

## 🏥 Health Check Endpoint

### Get API Info

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api`

**Expected Response (200 OK):**
```json
{
  "name": "Library Management System API",
  "version": "1.0.0",
  "description": "A microservices-based library management system",
  "endpoints": { ... }
}
```

### Health Check

**Request:**
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/health`

**Expected Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
```

---

## 📋 Complete Testing Workflow

### Scenario 1: Complete Book Loan Cycle

1. **Create a Book**
   - POST `/api/books`
   - Save `id` from response

2. **Register a Member**
   - POST `/api/members`
   - Save `id` from response

3. **Borrow the Book**
   - POST `/api/loans`
   - Body: `{ "bookId": "...", "memberId": "...", "loanDays": 14 }`
   - Save `id` from response

4. **Check Book Availability**
   - GET `/api/books/{book-id}`
   - Verify `availableCopies` decreased by 1

5. **Check Member's Current Books**
   - GET `/api/members/{member-id}`
   - Verify `currentBooksCount` increased by 1

6. **Get Active Loans**
   - GET `/api/loans/active`
   - Verify your loan appears in the list

7. **Renew the Loan** (Optional)
   - PATCH `/api/loans/{loan-id}/renew?days=7`
   - Verify `dueDate` extended and `renewalCount` increased

8. **Return the Book**
   - POST `/api/loans/return`
   - Body: `{ "loanId": "...", "finePaid": 0 }`

9. **Verify Return**
   - GET `/api/books/{book-id}`
   - Verify `availableCopies` increased back
   - GET `/api/members/{member-id}`
   - Verify `currentBooksCount` decreased back

---

### Scenario 2: Testing Business Rules

1. **Test Maximum Books Limit**
   - Create a member
   - Borrow 5 books (default max)
   - Try to borrow 6th book → Should get 409 Conflict

2. **Test Book Availability**
   - Create a book with `totalCopies: 1`
   - Borrow it
   - Try to borrow it again → Should get 409 Conflict

3. **Test Fine Calculation**
   - Borrow a book
   - Wait or manually set `dueDate` in the past (if you modify code)
   - Try to return without paying full fine → Should get 400 Bad Request

4. **Test Renewal Limit**
   - Borrow a book
   - Renew it 2 times (max renewals)
   - Try to renew 3rd time → Should get 409 Conflict

5. **Test Overdue Renewal**
   - Borrow a book
   - Manually set `dueDate` in the past (if you modify code)
   - Try to renew → Should get 400 Bad Request

---

### Scenario 3: Error Handling

1. **Invalid Data Validation**
   - POST `/api/books` with invalid ISBN (too short)
   - POST `/api/members` with invalid email
   - Should get 400 Bad Request with validation errors

2. **Not Found Errors**
   - GET `/api/books/invalid-uuid`
   - Should get 404 Not Found

3. **Conflict Errors**
   - Create book with same ISBN twice
   - Should get 409 Conflict

---

## 🔧 Postman Tips & Tricks

### 1. Using Variables

In Postman, you can use variables to avoid hardcoding IDs:

1. After creating a book, add this to **Tests** tab:
   ```javascript
   pm.environment.set("book_id", pm.response.json().id);
   ```

2. In subsequent requests, use:
   ```
   http://localhost:3000/api/books/{{book_id}}
   ```

### 2. Pre-request Scripts

Add this to collection's **Pre-request Script** to auto-set timestamps:
```javascript
pm.environment.set("current_date", new Date().toISOString());
```

### 3. Test Scripts

Add validation in **Tests** tab:
```javascript
pm.test("Status code is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Response has id", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('id');
});
```

### 4. Collection Runner

Use Collection Runner to run all requests in sequence:
1. Click **Collections** → Your collection
2. Click **Run**
3. Select requests to run
4. Click **Run Library Management API**

---

## 🐛 Common Issues & Troubleshooting

### Issue 1: Connection Refused

**Error:** `Could not get any response`

**Solution:**
- Ensure the server is running: `npm run start:dev`
- Check the port: Should be `3000` (or check console output)
- Verify URL: `http://localhost:3000/api/...`

---

### Issue 2: Validation Errors

**Error:** `400 Bad Request` with validation messages

**Solution:**
- Check required fields are present
- Verify data types (numbers vs strings)
- Check field constraints (min/max values, string lengths)
- Ensure email format is valid
- Check ISBN length (10-17 characters)

---

### Issue 3: 404 Not Found

**Error:** `Book with ID {id} not found`

**Solution:**
- Verify the ID exists (GET all books/members first)
- Check if you're using the correct endpoint
- Ensure the resource wasn't deleted

---

### Issue 4: 409 Conflict

**Error:** Various conflict messages

**Solution:**
- **"Book not available"**: Check `availableCopies > 0`
- **"Member cannot borrow"**: Check membership status and current book count
- **"Already has active loan"**: Return the existing loan first
- **"Cannot delete with active loans"**: Return all loans first

---

### Issue 5: CORS Errors (if testing from browser)

**Error:** CORS policy blocked

**Solution:**
- The API has CORS enabled, but if issues persist:
- Check `main.ts` - `app.enableCors()` should be present
- For production, configure CORS properly

---

## 📊 Postman Collection JSON

You can import this collection directly into Postman:

```json
{
  "info": {
    "name": "Library Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Books",
      "item": [
        {
          "name": "Create Book",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"isbn\": \"978-0-13-468599-1\",\n  \"title\": \"The Pragmatic Programmer\",\n  \"author\": \"David Thomas, Andrew Hunt\",\n  \"publisher\": \"Addison-Wesley\",\n  \"publishedYear\": 2019,\n  \"genre\": \"Technology\",\n  \"totalCopies\": 5,\n  \"description\": \"Your journey to mastery\"\n}"
            },
            "url": {
              "raw": "http://localhost:3000/api/books",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "books"]
            }
          }
        },
        {
          "name": "Get All Books",
          "request": {
            "method": "GET",
            "url": {
              "raw": "http://localhost:3000/api/books",
              "protocol": "http",
              "host": ["localhost"],
              "port": "3000",
              "path": ["api", "books"]
            }
          }
        }
      ]
    }
  ]
}
```

**To import:**
1. Click **Import** in Postman
2. Paste the JSON or select the file
3. Collection will be created with all requests

---

## ✅ Quick Test Checklist

- [ ] Server is running (`npm run start:dev`)
- [ ] Health check returns 200 OK
- [ ] Can create a book
- [ ] Can create a member
- [ ] Can borrow a book
- [ ] Can return a book
- [ ] Can search books
- [ ] Can get loan statistics
- [ ] Validation errors work correctly
- [ ] Business rules are enforced (max books, renewals, etc.)

---

## 🎯 Next Steps

1. **Export Collection**: Share with team
2. **Create Environment Variables**: For different environments (dev, staging, prod)
3. **Add Tests**: Automate validation
4. **Documentation**: Use Postman's documentation feature
5. **Mock Server**: Create mock responses for frontend development

---

Happy Testing! 🚀

