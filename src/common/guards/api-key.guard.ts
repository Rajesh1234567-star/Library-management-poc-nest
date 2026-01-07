import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

/**
 * Custom Guard: API Key authentication
 * Usage: @UseGuards(ApiKeyGuard)
 * Requires X-API-Key header
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly validApiKeys = [
    process.env.API_KEY || 'demo-api-key-12345',
    'test-api-key',
  ];

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API Key is required. Provide X-API-Key header.');
    }

    if (!this.validApiKeys.includes(apiKey)) {
      throw new UnauthorizedException('Invalid API Key');
    }

    return true;
  }
}

