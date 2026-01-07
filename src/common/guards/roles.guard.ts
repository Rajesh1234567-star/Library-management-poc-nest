import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Custom Guard: Role-based access control
 * Usage: @UseGuards(RolesGuard) and @Roles('admin', 'librarian')
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true; // No roles required, allow access
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user; // Assuming user is attached by auth middleware

    // For demo purposes, we'll check a header or use a default role
    const userRole = request.headers['x-user-role'] || 'guest';

    return requiredRoles.some((role) => userRole === role);
  }
}

