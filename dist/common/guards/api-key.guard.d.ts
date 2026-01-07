import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class ApiKeyGuard implements CanActivate {
    private readonly validApiKeys;
    canActivate(context: ExecutionContext): boolean;
}
