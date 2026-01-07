import { Provider } from '@nestjs/common';
export declare const FEATURE_FLAGS = "FEATURE_FLAGS";
export interface FeatureFlags {
    enableApiKeyAuth: boolean;
    enableRateLimiting: boolean;
    enableRequestLogging: boolean;
    enableMetrics: boolean;
}
export declare const featureFlagsProvider: Provider;
