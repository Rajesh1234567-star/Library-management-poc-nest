import { DataSource, DataSourceOptions } from 'typeorm';
import { Book } from '../modules/books/entities/book.entity';
import { Member } from '../modules/members/entities/member.entity';
import { Loan } from '../modules/loans/entities/loan.entity';

export const typeOrmConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_NAME || 'library_management',
  entities: [Book, Member, Loan],
  synchronize: process.env.NODE_ENV !== 'production', // Auto-sync schema in dev
  logging: process.env.NODE_ENV === 'development',
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'migrations',
};

export default new DataSource(typeOrmConfig);

