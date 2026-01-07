import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';

export class ReturnLoanDto {
  @IsString()
  @IsNotEmpty()
  loanId: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  finePaid?: number;
}

