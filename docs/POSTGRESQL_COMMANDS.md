# PostgreSQL Connection & Commands Guide

## Connection Status ✅

**Current Connection:**
- **Database**: `library_management`
- **User**: `raajeshtank`
- **Host**: `localhost`
- **Port**: `5432`
- **PostgreSQL Version**: 14.18

---

## Quick Connection Commands

### Connect to Database

```bash
# Connect to library_management database
psql -U raajeshtank -d library_management

# Connect to default postgres database
psql -U raajeshtank -d postgres

# Connect with specific host and port
psql -U raajeshtank -d library_management -h localhost -p 5432
```

### Check Connection Info

```bash
# Show connection information
psql -U raajeshtank -d library_management -c "\conninfo"
```

---

## Database Management

### List All Databases

```bash
psql -U raajeshtank -d postgres -c "\l"
```

### Create Database

```bash
psql -U raajeshtank -d postgres -c "CREATE DATABASE library_management;"
```

### Drop Database (⚠️ Careful!)

```bash
psql -U raajeshtank -d postgres -c "DROP DATABASE library_management;"
```

### Connect to Database

```bash
psql -U raajeshtank -d library_management
```

---

## Table Management

### List All Tables

```bash
psql -U raajeshtank -d library_management -c "\dt"
```

### Describe Table Structure

```bash
# Books table
psql -U raajeshtank -d library_management -c "\d books"

# Members table
psql -U raajeshtank -d library_management -c "\d members"

# Loans table
psql -U raajeshtank -d library_management -c "\d loans"
```

### List All Indexes

```bash
psql -U raajeshtank -d library_management -c "\di"
```

### List All Foreign Keys

```bash
psql -U raajeshtank -d library_management -c "\d+ loans"
```

---

## Data Queries

### Count Records

```bash
# Count all books
psql -U raajeshtank -d library_management -c "SELECT COUNT(*) FROM books;"

# Count all members
psql -U raajeshtank -d library_management -c "SELECT COUNT(*) FROM members;"

# Count all loans
psql -U raajeshtank -d library_management -c "SELECT COUNT(*) FROM loans;"
```

### View All Data

```bash
# View all books
psql -U raajeshtank -d library_management -c "SELECT * FROM books;"

# View all members
psql -U raajeshtank -d library_management -c "SELECT * FROM members;"

# View all loans
psql -U raajeshtank -d library_management -c "SELECT * FROM loans;"
```

### View Limited Data

```bash
# First 5 books
psql -U raajeshtank -d library_management -c "SELECT * FROM books LIMIT 5;"

# Active loans
psql -U raajeshtank -d library_management -c "SELECT * FROM loans WHERE status = 'active';"
```

---

## Useful SQL Queries

### Find Available Books

```sql
SELECT id, title, author, availableCopies, totalCopies 
FROM books 
WHERE availableCopies > 0;
```

### Find Active Members

```sql
SELECT id, "membershipNumber", "firstName", "lastName", email, "membershipStatus"
FROM members 
WHERE "membershipStatus" = 'active';
```

### Find Overdue Loans

```sql
SELECT l.id, l."bookTitle", l."memberName", l."dueDate", l.status
FROM loans l
WHERE l.status = 'active' AND l."dueDate" < NOW();
```

### Find Member's Loan History

```sql
SELECT l.*, b.title, b.isbn
FROM loans l
JOIN books b ON l."bookId" = b.id
WHERE l."memberId" = 'MEMBER_UUID_HERE';
```

### Find Book's Loan History

```sql
SELECT l.*, m."firstName", m."lastName", m.email
FROM loans l
JOIN members m ON l."memberId" = m.id
WHERE l."bookId" = 'BOOK_UUID_HERE';
```

### Statistics Query

```sql
SELECT 
  (SELECT COUNT(*) FROM books) as total_books,
  (SELECT COUNT(*) FROM members) as total_members,
  (SELECT COUNT(*) FROM loans) as total_loans,
  (SELECT COUNT(*) FROM loans WHERE status = 'active') as active_loans,
  (SELECT COUNT(*) FROM loans WHERE status = 'returned') as returned_loans,
  (SELECT SUM(fine) FROM loans WHERE status = 'returned') as total_fines;
```

---

## Interactive psql Commands

Once connected to psql, you can use these commands:

```
\?          - Show help
\l          - List all databases
\c dbname   - Connect to database
\dt         - List all tables
\d table    - Describe table structure
\du         - List all users/roles
\q          - Quit psql
\conninfo   - Show connection info
\timing     - Toggle query timing
\x          - Toggle expanded display
```

---

## Backup & Restore

### Backup Database

```bash
# Create backup
pg_dump -U raajeshtank -d library_management > backup.sql

# Create backup (compressed)
pg_dump -U raajeshtank -d library_management -F c > backup.dump
```

### Restore Database

```bash
# Restore from SQL file
psql -U raajeshtank -d library_management < backup.sql

# Restore from compressed dump
pg_restore -U raajeshtank -d library_management backup.dump
```

---

## Environment Variables

Your `.env` file contains:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=raajeshtank
DB_PASSWORD=
DB_NAME=library_management
```

---

## Connection from Application

The NestJS application connects using TypeORM with these settings:

- **Type**: PostgreSQL
- **Host**: `localhost`
- **Port**: `5432`
- **Username**: `raajeshtank`
- **Password**: (empty)
- **Database**: `library_management`
- **Synchronize**: `true` (development mode - auto-creates tables)

---

## Troubleshooting

### Connection Refused

```bash
# Check if PostgreSQL is running
pg_isready

# Check PostgreSQL status (macOS)
brew services list | grep postgresql
```

### Permission Denied

```bash
# Check user permissions
psql -U raajeshtank -d postgres -c "\du"
```

### Database Doesn't Exist

```bash
# Create the database
psql -U raajeshtank -d postgres -c "CREATE DATABASE library_management;"
```

---

## Quick Reference

### Most Common Commands

```bash
# Connect
psql -U raajeshtank -d library_management

# List tables
\dt

# Describe table
\d books

# Run SQL query
SELECT * FROM books LIMIT 5;

# Exit
\q
```

---

## Current Database Status

**Tables Created:**
- ✅ `books` - Book catalog
- ✅ `members` - Library members
- ✅ `loans` - Book loans

**Relationships:**
- ✅ Foreign keys between loans and books
- ✅ Foreign keys between loans and members
- ✅ Indexes on frequently queried columns

**Current Data:**
- Books: 0 records
- Members: 0 records
- Loans: 0 records

---

## Next Steps

1. **Add Data via API**: Use Postman or curl to create books, members, and loans
2. **Query Data**: Use SQL queries to view and analyze data
3. **Backup**: Create regular backups of your database
4. **Monitor**: Check database performance and size

---

**Connection is working perfectly!** ✅

