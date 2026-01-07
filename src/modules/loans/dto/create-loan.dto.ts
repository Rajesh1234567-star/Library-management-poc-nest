import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateLoanDto {
  @IsString()
  @IsNotEmpty()
  bookId: string;

  @IsString()
  @IsNotEmpty()
  memberId: string;

  @IsNumber()
  @Min(1)
  @Max(60)
  @IsOptional()
  loanDays?: number; // Default is 14 days
}

