import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Custom Decorator: Extracts current user from request
 * Usage: @CurrentUser() user: any
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

