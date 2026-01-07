import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ParseUUIDPipe,
  ParseIntSafePipe,
  RequestId,
  Public,
  Roles,
  RolesGuard,
  ApiKeyGuard,
  CurrentUser,
} from '../../common';

/**
 * Demo Controller: Demonstrates usage of all custom features
 * - Custom Pipes
 * - Custom Guards
 * - Custom Decorators
 * - Error Handling
 */
@Controller('demo')
export class DemoController {
  /**
   * Example: Custom Pipe - UUID validation
   * GET /demo/uuid/:id
   */
  @Get('uuid/:id')
  @Public()
  getByUuid(@Param('id', ParseUUIDPipe) id: string) {
    return {
      message: 'UUID validated successfully',
      id,
      type: typeof id,
    };
  }

  /**
   * Example: Custom Pipe - Integer validation with min/max
   * GET /demo/int?page=1&limit=10
   */
  @Get('int')
  @Public()
  getWithInt(
    @Query('page', new ParseIntSafePipe(1, 100)) page: number,
    @Query('limit', new ParseIntSafePipe(1, 50)) limit: number,
  ) {
    return {
      message: 'Integer validated successfully',
      page,
      limit,
      type: typeof page,
    };
  }

  /**
   * Example: Custom Decorator - Request ID
   * GET /demo/request-id
   */
  @Get('request-id')
  @Public()
  getRequestId(@RequestId() requestId: string) {
    return {
      message: 'Request ID extracted',
      requestId,
    };
  }

  /**
   * Example: Custom Guard - API Key
   * POST /demo/api-key
   * Headers: X-API-Key: demo-api-key-12345
   */
  @Post('api-key')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.OK)
  testApiKey(@Body() body: any, @RequestId() requestId: string) {
    return {
      message: 'API Key validated successfully',
      requestId,
      body,
    };
  }

  /**
   * Example: Custom Guard - Roles
   * GET /demo/roles
   * Headers: X-User-Role: admin (or librarian)
   */
  @Get('roles')
  @UseGuards(RolesGuard)
  @Roles('admin', 'librarian')
  testRoles(@CurrentUser() user: any) {
    return {
      message: 'Role-based access granted',
      user,
    };
  }

  /**
   * Example: Public endpoint (skip authentication)
   * GET /demo/public
   */
  @Get('public')
  @Public()
  publicEndpoint() {
    return {
      message: 'This is a public endpoint',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Example: Error handling demonstration
   * GET /demo/error/:type
   * Types: notfound, badrequest, conflict, server
   */
  @Get('error/:type')
  @Public()
  testError(@Param('type') type: string) {
    switch (type) {
      case 'notfound':
        throw new Error('Resource not found');
      case 'badrequest':
        throw new Error('Bad request');
      case 'conflict':
        throw new Error('Conflict occurred');
      case 'server':
        throw new Error('Internal server error');
      default:
        return {
          message: 'No error thrown',
          availableTypes: ['notfound', 'badrequest', 'conflict', 'server'],
        };
    }
  }

  /**
   * Example: Combined features
   * GET /demo/combined/:id?page=1
   */
  @Get('combined/:id')
  @Public()
  combinedFeatures(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('page', new ParseIntSafePipe(1)) page: number,
    @RequestId() requestId: string,
  ) {
    return {
      message: 'All features combined',
      id,
      page,
      requestId,
      timestamp: new Date().toISOString(),
    };
  }
}

