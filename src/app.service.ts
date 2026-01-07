import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getApiInfo() {
    return {
      name: 'Library Management System API',
      version: '1.0.0',
      description: 'A microservices-based library management system',
      endpoints: {
        books: {
          'GET /books': 'Get all books (supports ?search=query)',
          'GET /books/available': 'Get available books',
          'GET /books/:id': 'Get book by ID',
          'POST /books': 'Create a new book',
          'PATCH /books/:id': 'Update a book',
          'DELETE /books/:id': 'Delete a book',
        },
        members: {
          'GET /members': 'Get all members (supports ?search=query)',
          'GET /members/active': 'Get active members',
          'GET /members/:id': 'Get member by ID',
          'POST /members': 'Register a new member',
          'PATCH /members/:id': 'Update member details',
          'PATCH /members/:id/renew': 'Renew membership (supports ?months=N)',
          'DELETE /members/:id': 'Delete a member',
        },
        loans: {
          'GET /loans': 'Get all loans',
          'GET /loans/active': 'Get active loans',
          'GET /loans/overdue': 'Get overdue loans',
          'GET /loans/statistics': 'Get loan statistics',
          'GET /loans/member/:memberId': 'Get member loan history',
          'GET /loans/book/:bookId': 'Get book loan history',
          'GET /loans/:id': 'Get loan by ID',
          'POST /loans': 'Create a new loan (borrow a book)',
          'POST /loans/return': 'Return a book',
          'PATCH /loans/:id/renew': 'Renew a loan (supports ?days=N)',
        },
      },
    };
  }

  healthCheck() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
