import { PipeTransform, ArgumentMetadata } from '@nestjs/common';
export declare class ParseIntSafePipe implements PipeTransform<string, number> {
    private readonly min?;
    private readonly max?;
    constructor(min?: number, max?: number);
    transform(value: string, metadata: ArgumentMetadata): number;
}
