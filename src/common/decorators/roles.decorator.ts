import { SetMetadata } from '@nestjs/common';

/**
 * Custom Decorator: Roles
 * Usage: @Roles('admin', 'librarian')
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

