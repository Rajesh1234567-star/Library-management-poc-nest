"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeOrmConfig = void 0;
const typeorm_1 = require("typeorm");
const book_entity_1 = require("../modules/books/entities/book.entity");
const member_entity_1 = require("../modules/members/entities/member.entity");
const loan_entity_1 = require("../modules/loans/entities/loan.entity");
exports.typeOrmConfig = {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || undefined,
    database: process.env.DB_NAME || 'library_management',
    entities: [book_entity_1.Book, member_entity_1.Member, loan_entity_1.Loan],
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.NODE_ENV === 'development',
    migrations: ['dist/migrations/*.js'],
    migrationsTableName: 'migrations',
};
exports.default = new typeorm_1.DataSource(exports.typeOrmConfig);
//# sourceMappingURL=typeorm.config.js.map