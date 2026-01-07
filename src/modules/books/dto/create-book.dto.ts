import { IsString, IsNumber, IsOptional, Min, Max, IsNotEmpty, Length } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @Length(10, 17)
  isbn: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsString()
  @IsNotEmpty()
  publisher: string;

  @IsNumber()
  @Min(1000)
  @Max(new Date().getFullYear())
  publishedYear: number;

  @IsString()
  @IsNotEmpty()
  genre: string;

  @IsNumber()
  @Min(1)
  totalCopies: number;

  @IsString()
  @IsOptional()
  description?: string;
}

