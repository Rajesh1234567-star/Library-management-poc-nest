"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.featureFlagsProvider = exports.FEATURE_FLAGS = void 0;
const config_1 = require("@nestjs/config");
exports.FEATURE_FLAGS = 'FEATURE_FLAGS';
exports.featureFlagsProvider = {
    provide: exports.FEATURE_FLAGS,
    useFactory: (configService) => {
        return {
            enableApiKeyAuth: configService.get('ENABLE_API_KEY_AUTH', 'false') === 'true',
            enableRateLimiting: configService.get('ENABLE_RATE_LIMITING', 'false') === 'true',
            enableRequestLogging: configService.get('ENABLE_REQUEST_LOGGING', 'true') === 'true',
            enableMetrics: configService.get('ENABLE_METRICS', 'false') === 'true',
        };
    },
    inject: [config_1.ConfigService],
};
//# sourceMappingURL=feature-flags.provider.js.map