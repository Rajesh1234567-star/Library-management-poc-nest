import { Provider } from '@nestjs/common';
export declare const DATABASE_CONFIG = "DATABASE_CONFIG";
export interface DatabaseConfig {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    synchronize: boolean;
    logging: boolean;
}
export declare const databaseConfigProvider: Provider;
