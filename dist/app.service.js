"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
let AppService = class AppService {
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
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)()
], AppService);
//# sourceMappingURL=app.service.js.map