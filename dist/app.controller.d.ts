import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getApiInfo(): {
        name: string;
        version: string;
        description: string;
        endpoints: {
            books: {
                'GET /books': string;
                'GET /books/available': string;
                'GET /books/:id': string;
                'POST /books': string;
                'PATCH /books/:id': string;
                'DELETE /books/:id': string;
            };
            members: {
                'GET /members': string;
                'GET /members/active': string;
                'GET /members/:id': string;
                'POST /members': string;
                'PATCH /members/:id': string;
                'PATCH /members/:id/renew': string;
                'DELETE /members/:id': string;
            };
            loans: {
                'GET /loans': string;
                'GET /loans/active': string;
                'GET /loans/overdue': string;
                'GET /loans/statistics': string;
                'GET /loans/member/:memberId': string;
                'GET /loans/book/:bookId': string;
                'GET /loans/:id': string;
                'POST /loans': string;
                'POST /loans/return': string;
                'PATCH /loans/:id/renew': string;
            };
        };
    };
    healthCheck(): {
        status: string;
        timestamp: string;
        uptime: number;
    };
}
