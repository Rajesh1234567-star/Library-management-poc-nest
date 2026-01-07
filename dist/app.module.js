"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const core_1 = require("@nestjs/core");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const books_module_1 = require("./modules/books/books.module");
const members_module_1 = require("./modules/members/members.module");
const loans_module_1 = require("./modules/loans/loans.module");
const demo_module_1 = require("./modules/demo/demo.module");
const book_entity_1 = require("./modules/books/entities/book.entity");
const member_entity_1 = require("./modules/members/entities/member.entity");
const loan_entity_1 = require("./modules/loans/entities/loan.entity");
const common_2 = require("./common");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(common_2.RequestIdMiddleware, common_2.LoggingMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => ({
                    type: 'postgres',
                    host: configService.get('DB_HOST', 'localhost'),
                    port: configService.get('DB_PORT', 5432),
                    username: configService.get('DB_USERNAME', 'postgres'),
                    password: configService.get('DB_PASSWORD') || undefined,
                    database: configService.get('DB_NAME', 'library_management'),
                    entities: [book_entity_1.Book, member_entity_1.Member, loan_entity_1.Loan],
                    synchronize: configService.get('NODE_ENV') !== 'production',
                    logging: configService.get('NODE_ENV') === 'development',
                    migrations: ['dist/migrations/*.js'],
                    migrationsTableName: 'migrations',
                }),
                inject: [config_1.ConfigService],
            }),
            books_module_1.BooksModule,
            members_module_1.MembersModule,
            loans_module_1.LoansModule,
            demo_module_1.DemoModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_FILTER,
                useClass: common_2.AllExceptionsFilter,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: common_2.LoggingInterceptor,
            },
            common_2.databaseConfigProvider,
            common_2.featureFlagsProvider,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map