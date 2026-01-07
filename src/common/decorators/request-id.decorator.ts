import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Custom Decorator: Extracts request ID from request
 * Usage: @RequestId() requestId: string
 */
export const RequestId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return (request as any).requestId || 'unknown';
  },
);

