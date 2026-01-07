import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Dynamic Provider: Provides database configuration
 * Can be used to inject database config anywhere
 */
export const DATABASE_CONFIG = 'DATABASE_CONFIG';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
}

export const databaseConfigProvider: Provider = {
  provide: DATABASE_CONFIG,
  useFactory: (configService: ConfigService): DatabaseConfig => {
    return {
      host: configService.get<string>('DB_HOST', 'localhost'),
      port: configService.get<number>('DB_PORT', 5432),
      username: configService.get<string>('DB_USERNAME', 'postgres'),
      password: configService.get<string>('DB_PASSWORD') || '',
      database: configService.get<string>('DB_NAME', 'library_management'),
      synchronize: configService.get<string>('NODE_ENV') !== 'production',
      logging: configService.get<string>('NODE_ENV') === 'development',
    };
  },
  inject: [ConfigService],
};

