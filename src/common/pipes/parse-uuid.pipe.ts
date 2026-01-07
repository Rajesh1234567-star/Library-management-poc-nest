import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { isUUID } from 'class-validator';

/**
 * Custom Pipe: Validates and transforms UUID parameters
 * Usage: @Param('id', ParseUUIDPipe) id: string
 */
@Injectable()
export class ParseUUIDPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    if (!value) {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} is required`,
      );
    }

    if (!isUUID(value)) {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} must be a valid UUID`,
      );
    }

    return value;
  }
}

