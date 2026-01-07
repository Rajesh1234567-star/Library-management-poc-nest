# Code Flow Documentation

This document explains the complete execution flow of code in the Library Management System, tracing requests from HTTP entry point through all layers to response.

---

## 1. Application Bootstrap Flow

### Execution Path: `npm run start:dev` → Application Ready

```
1. Node.js executes: dist/main.js (compiled from src/main.ts)
   ↓
2. bootstrap() function called
   ↓
3. NestFactory.create(AppModule)
   ├── NestJS DI Container initializes
   ├── Scans AppModule metadata
   ├── Recursively resolves all imports:
   │   ├── BooksModule
   │   │   ├── Creates BooksService instance (singleton)
   │   │   └── Creates BooksController instance
   │   ├── MembersModule
   │   │   ├── Creates MembersService instance (singleton)
   │   │   └── Creates MembersController instance
   │   └── LoansModule
   │       ├── Imports BooksModule → Gets BooksService reference
   │       ├── Imports MembersModule → Gets MembersService reference
   │       ├── Creates LoansService instance (injects BooksService, MembersService)
   │       └── Creates LoansController instance
   └── AppModule fully initialized
   ↓
4. app.useGlobalPipes(new ValidationPipe({...}))
   └── Registers global validation middleware
   ↓
5. app.enableCors()
   └── Configures CORS headers
   ↓
6. app.setGlobalPrefix('api')
   └── All routes prefixed with /api
   ↓
7. app.listen(3000)
   └── Express server starts listening on port 3000
   ↓
8. Application ready - HTTP requests can be processed
```

**Key Files:**
- `src/main.ts` - Bootstrap function
- `src/app.module.ts` - Root module definition

---

## 2. General HTTP Request Lifecycle

Every HTTP request follows this pattern:

```
HTTP Request
    ↓
[Express Platform Layer]
    ↓
[Global ValidationPipe]
    ├── Validates request body against DTO decorators
    ├── Transforms plain objects to DTO class instances
    ├── Strips non-whitelisted properties
    └── If invalid → HTTP 400 Bad Request (stops here)
    ↓
[Route Resolution]
    ├── Matches URL pattern to Controller method
    ├── Extracts route parameters (@Param)
    ├── Extracts query parameters (@Query)
    └── Extracts body (@Body)
    ↓
[Controller Method Execution]
    └── Calls injected Service method
    ↓
[Service Layer]
    ├── Business logic execution
    ├── Entity state mutations
    ├── Cross-service calls (if needed)
    └── Returns entity/array/void
    ↓
[NestJS Serialization]
    └── Converts return value to JSON
    ↓
HTTP Response
```

---

## 3. Flow Example 1: Creating a Book

**Request:** `POST /api/books`

**Request Body:**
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

### Step-by-Step Execution:

#### Step 1: HTTP Request Reception
```
HTTP POST /api/books
Content-Type: application/json
Body: {...}
```

#### Step 2: Global Validation Pipe (`main.ts:9-18`)
```typescript
ValidationPipe.process() executes:
  ├── Parses JSON body
  ├── Creates CreateBookDto instance
  ├── Applies decorator validations:
  │   ├── @IsString(), @IsNotEmpty(), @Length(10,17) on isbn ✓
  │   ├── @IsString(), @IsNotEmpty() on title ✓
  │   ├── @IsString(), @IsNotEmpty() on author ✓
  │   ├── @IsString(), @IsNotEmpty() on publisher ✓
  │   ├── @IsNumber(), @Min(1000), @Max(2024) on publishedYear ✓
  │   ├── @IsString(), @IsNotEmpty() on genre ✓
  │   ├── @IsNumber(), @Min(1) on totalCopies ✓
  │   └── @IsString(), @IsOptional() on description ✓
  └── If any validation fails → HTTP 400 (stops here)
```

#### Step 3: Route Resolution (`books.controller.ts:21-24`)
```typescript
@Post() decorator matches POST /api/books
↓
BooksController.create() method invoked
↓
Parameter extraction:
  createMemberDto = validated CreateBookDto instance from @Body()
```

#### Step 4: Controller Execution (`books.controller.ts:23`)
```typescript
return this.booksService.create(createBookDto);
    ↓
    Invokes BooksService.create() with validated DTO
```

#### Step 5: Service Layer - Validation (`books.service.ts:11-16`)
```typescript
BooksService.create(createBookDto: CreateBookDto):
  ↓
  1. this.findByIsbn(createBookDto.isbn)
     ├── Iterates: Array.from(this.books.values())
     ├── Filters: .find(book => book.isbn === createBookDto.isbn)
     └── Returns: Book | undefined (checks for duplicates)
  
  2. If existingBook found:
     └── throw new ConflictException(...) → HTTP 409
  
  3. Continue if ISBN is unique
```

#### Step 6: Service Layer - Entity Creation (`books.service.ts:18-22`)
```typescript
const book = new Book({
  id: uuidv4(),  // Generates: "550e8400-e29b-41d4-a716-446655440000"
  ...createBookDto,  // Spreads all DTO properties
  availableCopies: createBookDto.totalCopies,  // Initially all copies available
});
```

**Book Constructor Execution (`book.entity.ts:15-19`):**
```typescript
constructor(partial: Partial<Book>):
  ├── Object.assign(this, partial)  // Copies all properties
  ├── this.createdAt = this.createdAt || new Date()  // Sets timestamp
  └── this.updatedAt = new Date()  // Sets timestamp
```

#### Step 7: Service Layer - Persistence (`books.service.ts:24`)
```typescript
this.books.set(book.id, book);
    ↓
    Stores in Map<string, Book>:
      Key: "550e8400-e29b-41d4-a716-446655440000"
      Value: Book entity instance
```

#### Step 8: Return Value Propagation
```typescript
return book;  // Returns Book entity
    ↓
    Controller receives Book entity
    ↓
    return this.booksService.create(createBookDto);  // Controller returns Book
```

#### Step 9: NestJS Serialization
```typescript
NestJS automatically serializes Book entity to JSON:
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

#### Step 10: HTTP Response
```
HTTP/1.1 201 Created
Content-Type: application/json
Body: { JSON serialized Book entity }
```

---

## 4. Flow Example 2: Borrowing a Book (Complex Cross-Module Flow)

**Request:** `POST /api/loans`

**Request Body:**
```json
{
  "bookId": "book-uuid-123",
  "memberId": "member-uuid-456",
  "loanDays": 14
}
```

### Step-by-Step Execution:

#### Step 1-3: HTTP → Validation → Route Resolution
(Same as previous example, validates against `CreateLoanDto`)

#### Step 4: Controller Execution (`loans.controller.ts:22-23`)
```typescript
@Post()
@HttpCode(HttpStatus.CREATED)
create(@Body() createLoanDto: CreateLoanDto) {
  return this.loansService.create(createLoanDto);
}
```

#### Step 5: Service Layer - Book Validation (`loans.service.ts:25`)
```typescript
const book = this.booksService.findOne(createLoanDto.bookId);
    ↓
    BooksService.findOne() execution:
      ├── book = this.books.get(createLoanDto.bookId)  // O(1) Map lookup
      ├── If !book:
      │   └── throw new NotFoundException(...) → HTTP 404
      └── Return: Book entity
```

#### Step 6: Service Layer - Member Validation (`loans.service.ts:26`)
```typescript
const member = this.membersService.findOne(createLoanDto.memberId);
    ↓
    MembersService.findOne() execution:
      ├── member = this.members.get(createLoanDto.memberId)  // O(1) Map lookup
      ├── If !member:
      │   └── throw new NotFoundException(...) → HTTP 404
      └── Return: Member entity
```

#### Step 7: Business Rule Validation - Book Availability (`loans.service.ts:29-31`)
```typescript
if (book.availableCopies <= 0) {
  throw new ConflictException(`Book "${book.title}" is not available for loan`);
}
    ↓
    If condition true → HTTP 409 Conflict (stops here)
```

#### Step 8: Business Rule Validation - Member Eligibility (`loans.service.ts:34-39`)
```typescript
if (!member.canBorrow()) {
  throw new ConflictException(...);
}
    ↓
    Member.canBorrow() method execution (member.entity.ts:36-42):
      ├── Checks: membershipStatus === MembershipStatus.ACTIVE
      ├── Checks: currentBooksCount < maxBooksAllowed
      ├── Checks: new Date() <= membershipEndDate
      └── Returns: boolean
    ↓
    If false → HTTP 409 Conflict (stops here)
```

#### Step 9: Business Rule Validation - Duplicate Loan Check (`loans.service.ts:42-48`)
```typescript
const existingLoan = this.findActiveLoanByBookAndMember(
  createLoanDto.bookId,
  createLoanDto.memberId,
);
    ↓
    findActiveLoanByBookAndMember() execution (loans.service.ts:86-93):
      ├── Array.from(this.loans.values())  // Convert Map to Array
      ├── .find(loan =>
      │     loan.bookId === createLoanDto.bookId &&
      │     loan.memberId === createLoanDto.memberId &&
      │     loan.status === LoanStatus.ACTIVE
      │   )
      └── Returns: Loan | undefined
    ↓
    If existingLoan found → HTTP 409 Conflict (stops here)
```

#### Step 10: Loan Entity Creation (`loans.service.ts:50-64`)
```typescript
const loanDays = createLoanDto.loanDays || 14;  // Default: 14 days
const loanDate = new Date();  // Current timestamp
const dueDate = new Date(loanDate);
dueDate.setDate(dueDate.getDate() + loanDays);  // Adds days to dueDate

const loan = new Loan({
  id: uuidv4(),
  bookId: book.id,
  memberId: member.id,
  bookTitle: book.title,  // Denormalized for quick access
  memberName: member.fullName,  // Denormalized for quick access
  loanDate,
  dueDate,
  status: LoanStatus.ACTIVE,
});
```

**Loan Constructor Execution (`loan.entity.ts:22-29`):**
```typescript
constructor(partial: Partial<Loan>):
  ├── Object.assign(this, partial)
  ├── this.createdAt = this.createdAt || new Date()
  ├── this.updatedAt = new Date()
  ├── this.renewalCount = this.renewalCount || 0  // Default: 0
  ├── this.fine = this.fine || 0  // Default: 0
  └── this.status = this.status || LoanStatus.ACTIVE  // Default: ACTIVE
```

#### Step 11: State Mutations - Book Availability (`loans.service.ts:67`)
```typescript
this.booksService.updateAvailability(book.id, -1);
    ↓
    BooksService.updateAvailability() execution (books.service.ts:89-104):
      ├── const book = this.findOne(id)  // Retrieves book from Map
      ├── const newAvailable = book.availableCopies + increment  // -1
      ├── Validates: newAvailable >= 0 (throws if negative)
      ├── Validates: newAvailable <= book.totalCopies
      ├── book.availableCopies = newAvailable  // Mutates entity
      ├── book.updatedAt = new Date()  // Updates timestamp
      └── this.books.set(id, book)  // Persists to Map
```

#### Step 12: State Mutations - Member Book Count (`loans.service.ts:68`)
```typescript
this.membersService.updateBooksCount(member.id, 1);
    ↓
    MembersService.updateBooksCount() execution (members.service.ts:108-125):
      ├── const member = this.findOne(id)  // Retrieves member from Map
      ├── const newCount = member.currentBooksCount + increment  // +1
      ├── Validates: newCount >= 0
      ├── Validates: newCount <= member.maxBooksAllowed
      ├── member.currentBooksCount = newCount  // Mutates entity
      ├── member.updatedAt = new Date()  // Updates timestamp
      └── this.members.set(id, member)  // Persists to Map
```

#### Step 13: Loan Persistence (`loans.service.ts:70`)
```typescript
this.loans.set(loan.id, loan);
    ↓
    Stores in Map<string, Loan>:
      Key: loan.id (UUID)
      Value: Loan entity instance
```

#### Step 14: Return and Response
```typescript
return loan;  // Returns Loan entity
    ↓
    Serialized to JSON
    ↓
    HTTP 201 Created with Loan JSON
```

### State Changes Summary:
1. **Book entity**: `availableCopies` decreased by 1
2. **Member entity**: `currentBooksCount` increased by 1
3. **New Loan entity**: Created and stored in loans Map

---

## 5. Flow Example 3: Returning a Book with Fine Calculation

**Request:** `POST /api/loans/return`

**Request Body:**
```json
{
  "loanId": "loan-uuid-789",
  "finePaid": 2.50
}
```

### Step-by-Step Execution:

#### Step 1-3: HTTP → Validation → Route Resolution
(Validates against `ReturnLoanDto`)

#### Step 4: Controller Execution (`loans.controller.ts:61-68`)
```typescript
@Post('return')
@HttpCode(HttpStatus.OK)
returnBook(@Body() returnLoanDto: ReturnLoanDto) {
  return this.loansService.returnBook(
    returnLoanDto.loanId,
    returnLoanDto.finePaid,
  );
}
```

#### Step 5: Loan Retrieval (`loans.service.ts:117`)
```typescript
const loan = this.findOne(loanId);
    ↓
    LoansService.findOne() execution:
      ├── loan = this.loans.get(loanId)  // O(1) lookup
      ├── If !loan:
      │   └── throw new NotFoundException(...) → HTTP 404
      └── Return: Loan entity
```

#### Step 6: Already Returned Check (`loans.service.ts:119-121`)
```typescript
if (loan.status === LoanStatus.RETURNED) {
  throw new BadRequestException('Book has already been returned');
}
    ↓
    If true → HTTP 400 Bad Request (stops here)
```

#### Step 7: Fine Calculation (`loans.service.ts:123`)
```typescript
const fine = loan.calculateFine(this.FINE_PER_DAY);  // FINE_PER_DAY = 0.5
    ↓
    Loan.calculateFine() execution (loan.entity.ts:38-46):
      ├── if (!this.isOverdue()) return 0;
      │   ↓
      │   isOverdue() execution (loan.entity.ts:31-36):
      │     ├── if (this.status === LoanStatus.RETURNED) return false;
      │     ├── return new Date() > this.dueDate;  // Compares current time with dueDate
      │     └── Returns: boolean
      │
      └── If overdue:
          ├── const today = new Date()
          ├── const diffTime = today.getTime() - this.dueDate.getTime()  // Milliseconds
          ├── const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))  // Convert to days
          └── return diffDays * finePerDay  // Example: 5 days * 0.5 = 2.50
```

**Example Calculation:**
```
Today: 2024-01-20
DueDate: 2024-01-15
Diff: 5 days
Fine: 5 * 0.50 = $2.50
```

#### Step 8: Fine Payment Validation (`loans.service.ts:124-128`)
```typescript
if (fine > 0 && finePaid < fine) {
  throw new BadRequestException(
    `Outstanding fine of $${fine.toFixed(2)} must be paid. Received: $${finePaid.toFixed(2)}`,
  );
}
    ↓
    Example: fine = 2.50, finePaid = 2.00
    → Condition true → HTTP 400 Bad Request (stops here)
    
    Example: fine = 2.50, finePaid = 2.50
    → Condition false → Continue
```

#### Step 9: Loan State Update (`loans.service.ts:130-133`)
```typescript
loan.returnDate = new Date();  // Sets return timestamp
loan.status = LoanStatus.RETURNED;  // Changes status
loan.fine = fine;  // Records calculated fine
loan.updatedAt = new Date();  // Updates timestamp
```

#### Step 10: State Mutation - Book Availability (`loans.service.ts:136`)
```typescript
this.booksService.updateAvailability(loan.bookId, 1);
    ↓
    BooksService.updateAvailability() execution:
      ├── book.availableCopies += 1  // Increment available copies
      └── Persists to Map
```

#### Step 11: State Mutation - Member Book Count (`loans.service.ts:137`)
```typescript
this.membersService.updateBooksCount(loan.memberId, -1);
    ↓
    MembersService.updateBooksCount() execution:
      ├── member.currentBooksCount -= 1  // Decrement current books
      └── Persists to Map
```

#### Step 12: Loan Persistence (`loans.service.ts:139`)
```typescript
this.loans.set(loanId, loan);
    ↓
    Updates loan in Map (entity already mutated)
```

#### Step 13: Return and Response
```typescript
return loan;  // Returns updated Loan entity with returnDate and fine
    ↓
    HTTP 200 OK with Loan JSON
```

---

## 6. Flow Example 4: Search Operation with Query Parameters

**Request:** `GET /api/books?search=pragmatic`

### Step-by-Step Execution:

#### Step 1: HTTP Request
```
GET /api/books?search=pragmatic
```

#### Step 2: Route Resolution (`books.controller.ts:27-33`)
```typescript
@Get()
findAll(@Query('search') search?: string) {
  if (search) {
    return this.booksService.search(search);
  }
  return this.booksService.findAll();
}
    ↓
    @Query('search') extracts: search = "pragmatic"
    ↓
    Condition: search is truthy → executes search()
```

#### Step 3: Service Search Execution (`books.service.ts:44-52`)
```typescript
search(query: string): Book[] {
  const lowerQuery = query.toLowerCase();  // "pragmatic"
  return Array.from(this.books.values()).filter(
    book =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery) ||
      book.genre.toLowerCase().includes(lowerQuery),
  );
}
```

**Detailed Filter Execution:**
```
1. Array.from(this.books.values())
   └── Converts Map<string, Book> to Book[]
   
2. .filter() iteration for each book:
   ├── book.title.toLowerCase() → "the pragmatic programmer"
   ├── .includes("pragmatic") → true ✓
   ├── If any condition true → include in result
   └── If all conditions false → exclude from result
   
3. Returns: Book[] (filtered array)
```

#### Step 4: Return and Response
```typescript
return filtered Book[];  // Returns array of matching books
    ↓
    HTTP 200 OK with JSON array
```

---

## 7. Error Flow Example: Validation Failure

**Request:** `POST /api/books`

**Invalid Request Body:**
```json
{
  "isbn": "123",  // Invalid: too short (must be 10-17 chars)
  "title": "",  // Invalid: empty (must not be empty)
  "publishedYear": 500  // Invalid: below minimum (must be >= 1000)
}
```

### Execution Flow:

#### Step 1-2: HTTP Request → Validation Pipe

```typescript
ValidationPipe.process() executes:
  ├── Creates CreateBookDto instance
  ├── Applies decorator validations:
  │   ├── @Length(10,17) on isbn
  │   │   └── "123".length = 3 → FAIL ❌
  │   ├── @IsNotEmpty() on title
  │   │   └── "".length = 0 → FAIL ❌
  │   └── @Min(1000) on publishedYear
  │       └── 500 < 1000 → FAIL ❌
  │
  └── Validation fails → Exception thrown
```

#### Step 3: Exception Handling
```typescript
NestJS Exception Filter catches validation error:
  ├── Creates BadRequestException
  ├── Extracts validation errors from class-validator
  └── Formats error response
```

#### Step 4: HTTP Response
```
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "statusCode": 400,
  "message": [
    "isbn must be longer than or equal to 10 characters",
    "title should not be empty",
    "publishedYear must not be less than 1000"
  ],
  "error": "Bad Request"
}
```

**Note:** Execution stops at validation - Controller and Service never execute.

---

## 8. Dependency Injection Flow Example

When `LoansService` is instantiated, here's how DI resolves dependencies:

### Step 1: Module Loading
```typescript
AppModule loads:
  ├── BooksModule
  │   └── exports: [BooksService]
  ├── MembersModule
  │   └── exports: [MembersService]
  └── LoansModule
      └── imports: [BooksModule, MembersModule]
```

### Step 2: Service Instantiation
```typescript
NestJS DI Container creates LoansService:
  ├── Scans constructor: constructor(booksService, membersService)
  ├── Resolves BooksService:
  │   ├── Checks LoansModule.imports → finds BooksModule
  │   ├── Checks BooksModule.exports → finds BooksService
  │   └── Gets or creates BooksService singleton instance
  │
  ├── Resolves MembersService:
  │   ├── Checks LoansModule.imports → finds MembersModule
  │   ├── Checks MembersModule.exports → finds MembersService
  │   └── Gets or creates MembersService singleton instance
  │
  └── Instantiates LoansService with resolved dependencies
```

### Step 3: Controller Instantiation
```typescript
NestJS DI Container creates LoansController:
  ├── Scans constructor: constructor(loansService)
  ├── Resolves LoansService from LoansModule.providers
  └── Instantiates LoansController with LoansService
```

---

## 9. Request Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    HTTP Client Request                      │
│         POST /api/loans                                     │
│         Body: { bookId: "...", memberId: "..." }           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Express HTTP Platform Layer                    │
│              (NestJS Platform Express)                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Global ValidationPipe                          │
│  • Parses JSON body                                         │
│  • Creates CreateLoanDto instance                          │
│  • Validates decorators (@IsString, @IsNotEmpty, etc.)     │
│  • If invalid → 400 Bad Request                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Route Resolver                                 │
│  • Matches POST /api/loans to LoansController.create()     │
│  • Extracts @Body() → CreateLoanDto                        │
│  • Extracts @Param() and @Query() if present              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              LoansController.create()                       │
│  • Receives validated CreateLoanDto                        │
│  • Calls: this.loansService.create(createLoanDto)          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              LoansService.create()                          │
│  • Calls: this.booksService.findOne(bookId)                │
│  • Calls: this.membersService.findOne(memberId)            │
│  • Validates business rules                                │
│  • Creates Loan entity                                     │
│  • Calls: this.booksService.updateAvailability()           │
│  • Calls: this.membersService.updateBooksCount()           │
│  • Stores loan in Map                                      │
│  • Returns Loan entity                                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              NestJS Serialization                           │
│  • Converts Loan entity to JSON                            │
│  • Sets Content-Type: application/json                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    HTTP Response                            │
│         HTTP/1.1 201 Created                                │
│         Content-Type: application/json                      │
│         Body: { Loan JSON }                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. Key Execution Patterns

### Pattern 1: Service-to-Service Communication
Services call other services through injected dependencies:
- `LoansService` → `BooksService.findOne()`
- `LoansService` → `MembersService.findOne()`

### Pattern 2: State Mutation Pattern
Services mutate entities in-place then persist:
```typescript
1. Retrieve: const entity = this.map.get(id)
2. Mutate: entity.property = newValue
3. Persist: this.map.set(id, entity)
```

### Pattern 3: Early Return on Validation Failure
Business logic validates early and throws exceptions:
```typescript
if (invalidCondition) {
  throw new ConflictException(...);  // Stops execution
}
// Continue only if validation passes
```

### Pattern 4: Default Value Pattern
Entities use constructor defaults:
```typescript
this.renewalCount = this.renewalCount || 0;  // Default if undefined
```

### Pattern 5: Query Parameter Optional Pattern
Controllers check for optional query params:
```typescript
findAll(@Query('search') search?: string) {
  if (search) {
    return this.search(search);  // Specialized path
  }
  return this.findAll();  // Default path
}
```

---

## 11. Data Flow Through Layers

```
HTTP Request (Plain JSON)
    ↓
[ValidationPipe Transformation]
    ↓
DTO Class Instance (Validated, Typed)
    ↓
[Controller]
    ↓
[Service Method]
    ↓
Entity Class Instance (Domain Model)
    ↓
[Entity State Mutation]
    ↓
[Map Storage] (In-Memory Persistence)
    ↓
Entity Class Instance (Returned)
    ↓
[Automatic JSON Serialization]
    ↓
HTTP Response (Plain JSON)
```

---

## Summary

This codebase follows a **strict layered architecture** with clear separation of concerns:

1. **HTTP Layer** (Controllers): Handles routing, parameter extraction
2. **Validation Layer** (Pipes + DTOs): Ensures data integrity
3. **Business Logic Layer** (Services): Implements domain rules
4. **Data Layer** (Entities + Maps): Manages state persistence

Each layer has specific responsibilities, and data flows unidirectionally through validation → controller → service → storage → response.

