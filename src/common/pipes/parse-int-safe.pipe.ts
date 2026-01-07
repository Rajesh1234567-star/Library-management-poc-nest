import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

/**
 * Custom Pipe: Safely parses and validates integer values
 * Usage: @Query('page', ParseIntSafePipe) page: number
 */
@Injectable()
export class ParseIntSafePipe implements PipeTransform<string, number> {
  private readonly min?: number;
  private readonly max?: number;

  constructor(min?: number, max?: number) {
    this.min = min;
    this.max = max;
  }

  transform(value: string, metadata: ArgumentMetadata): number {
    if (value === undefined || value === null || value === '') {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} is required`,
      );
    }

    const parsed = parseInt(value, 10);

    if (isNaN(parsed)) {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} must be a valid integer`,
      );
    }

    if (this.min !== undefined && parsed < this.min) {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} must be at least ${this.min}`,
      );
    }

    if (this.max !== undefined && parsed > this.max) {
      throw new BadRequestException(
        `Validation failed: ${metadata.data} must be at most ${this.max}`,
      );
    }

    return parsed;
  }
}

