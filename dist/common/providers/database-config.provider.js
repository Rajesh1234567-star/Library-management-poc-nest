"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseConfigProvider = exports.DATABASE_CONFIG = void 0;
const config_1 = require("@nestjs/config");
exports.DATABASE_CONFIG = 'DATABASE_CONFIG';
exports.databaseConfigProvider = {
    provide: exports.DATABASE_CONFIG,
    useFactory: (configService) => {
        return {
            host: configService.get('DB_HOST', 'localhost'),
            port: configService.get('DB_PORT', 5432),
            username: configService.get('DB_USERNAME', 'postgres'),
            password: configService.get('DB_PASSWORD') || '',
            database: configService.get('DB_NAME', 'library_management'),
            synchronize: configService.get('NODE_ENV') !== 'production',
            logging: configService.get('NODE_ENV') === 'development',
        };
    },
    inject: [config_1.ConfigService],
};
//# sourceMappingURL=database-config.provider.js.map