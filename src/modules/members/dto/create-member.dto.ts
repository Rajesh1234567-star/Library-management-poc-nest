import { IsString, IsEmail, IsNotEmpty, IsOptional, IsNumber, Min, Max, IsDateString } from 'class-validator';

export class CreateMemberDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsDateString()
  @IsOptional()
  membershipEndDate?: string;

  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  maxBooksAllowed?: number;
}

