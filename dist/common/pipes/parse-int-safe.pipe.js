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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParseIntSafePipe = void 0;
const common_1 = require("@nestjs/common");
let ParseIntSafePipe = class ParseIntSafePipe {
    constructor(min, max) {
        this.min = min;
        this.max = max;
    }
    transform(value, metadata) {
        if (value === undefined || value === null || value === '') {
            throw new common_1.BadRequestException(`Validation failed: ${metadata.data} is required`);
        }
        const parsed = parseInt(value, 10);
        if (isNaN(parsed)) {
            throw new common_1.BadRequestException(`Validation failed: ${metadata.data} must be a valid integer`);
        }
        if (this.min !== undefined && parsed < this.min) {
            throw new common_1.BadRequestException(`Validation failed: ${metadata.data} must be at least ${this.min}`);
        }
        if (this.max !== undefined && parsed > this.max) {
            throw new common_1.BadRequestException(`Validation failed: ${metadata.data} must be at most ${this.max}`);
        }
        return parsed;
    }
};
exports.ParseIntSafePipe = ParseIntSafePipe;
exports.ParseIntSafePipe = ParseIntSafePipe = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Number, Number])
], ParseIntSafePipe);
//# sourceMappingURL=parse-int-safe.pipe.js.map