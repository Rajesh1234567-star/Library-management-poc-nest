import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Dynamic Provider: Feature flags configuration
 * Allows enabling/disabling features via environment variables
 */
export const FEATURE_FLAGS = 'FEATURE_FLAGS';

export interface FeatureFlags {
  enableApiKeyAuth: boolean;
  enableRateLimiting: boolean;
  enableRequestLogging: boolean;
  enableMetrics: boolean;
}

export const featureFlagsProvider: Provider = {
  provide: FEATURE_FLAGS,
  useFactory: (configService: ConfigService): FeatureFlags => {
    return {
      enableApiKeyAuth:
        configService.get<string>('ENABLE_API_KEY_AUTH', 'false') === 'true',
      enableRateLimiting:
        configService.get<string>('ENABLE_RATE_LIMITING', 'false') === 'true',
      enableRequestLogging:
        configService.get<string>('ENABLE_REQUEST_LOGGING', 'true') === 'true',
      enableMetrics:
        configService.get<string>('ENABLE_METRICS', 'false') === 'true',
    };
  },
  inject: [ConfigService],
};

