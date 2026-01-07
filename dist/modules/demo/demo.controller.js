"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DemoController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("../../common");
let DemoController = class DemoController {
    getByUuid(id) {
        return {
            message: 'UUID validated successfully',
            id,
            type: typeof id,
        };
    }
    getWithInt(page, limit) {
        return {
            message: 'Integer validated successfully',
            page,
            limit,
            type: typeof page,
        };
    }
    getRequestId(requestId) {
        return {
            message: 'Request ID extracted',
            requestId,
        };
    }
    testApiKey(body, requestId) {
        return {
            message: 'API Key validated successfully',
            requestId,
            body,
        };
    }
    testRoles(user) {
        return {
            message: 'Role-based access granted',
            user,
        };
    }
    publicEndpoint() {
        return {
            message: 'This is a public endpoint',
            timestamp: new Date().toISOString(),
        };
    }
    testError(type) {
        switch (type) {
            case 'notfound':
                throw new Error('Resource not found');
            case 'badrequest':
                throw new Error('Bad request');
            case 'conflict':
                throw new Error('Conflict occurred');
            case 'server':
                throw new Error('Internal server error');
            default:
                return {
                    message: 'No error thrown',
                    availableTypes: ['notfound', 'badrequest', 'conflict', 'server'],
                };
        }
    }
    combinedFeatures(id, page, requestId) {
        return {
            message: 'All features combined',
            id,
            page,
            requestId,
            timestamp: new Date().toISOString(),
        };
    }
};
exports.DemoController = DemoController;
__decorate([
    (0, common_1.Get)('uuid/:id'),
    (0, common_2.Public)(),
    __param(0, (0, common_1.Param)('id', common_2.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "getByUuid", null);
__decorate([
    (0, common_1.Get)('int'),
    (0, common_2.Public)(),
    __param(0, (0, common_1.Query)('page', new common_2.ParseIntSafePipe(1, 100))),
    __param(1, (0, common_1.Query)('limit', new common_2.ParseIntSafePipe(1, 50))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "getWithInt", null);
__decorate([
    (0, common_1.Get)('request-id'),
    (0, common_2.Public)(),
    __param(0, (0, common_2.RequestId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "getRequestId", null);
__decorate([
    (0, common_1.Post)('api-key'),
    (0, common_1.UseGuards)(common_2.ApiKeyGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_2.RequestId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "testApiKey", null);
__decorate([
    (0, common_1.Get)('roles'),
    (0, common_1.UseGuards)(common_2.RolesGuard),
    (0, common_2.Roles)('admin', 'librarian'),
    __param(0, (0, common_2.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "testRoles", null);
__decorate([
    (0, common_1.Get)('public'),
    (0, common_2.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "publicEndpoint", null);
__decorate([
    (0, common_1.Get)('error/:type'),
    (0, common_2.Public)(),
    __param(0, (0, common_1.Param)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "testError", null);
__decorate([
    (0, common_1.Get)('combined/:id'),
    (0, common_2.Public)(),
    __param(0, (0, common_1.Param)('id', common_2.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('page', new common_2.ParseIntSafePipe(1))),
    __param(2, (0, common_2.RequestId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String]),
    __metadata("design:returntype", void 0)
], DemoController.prototype, "combinedFeatures", null);
exports.DemoController = DemoController = __decorate([
    (0, common_1.Controller)('demo')
], DemoController);
//# sourceMappingURL=demo.controller.js.map