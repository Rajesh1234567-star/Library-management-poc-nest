import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createLoanDto: CreateLoanDto) {
    return this.loansService.create(createLoanDto);
  }

  @Get()
  findAll() {
    return this.loansService.findAll();
  }

  @Get('active')
  getActiveLoans() {
    return this.loansService.getActiveLoans();
  }

  @Get('overdue')
  getOverdueLoans() {
    return this.loansService.getOverdueLoans();
  }

  @Get('statistics')
  getStatistics() {
    return this.loansService.getLoanStatistics();
  }

  @Get('member/:memberId')
  getMemberLoans(@Param('memberId') memberId: string) {
    return this.loansService.getMemberLoanHistory(memberId);
  }

  @Get('book/:bookId')
  getBookLoans(@Param('bookId') bookId: string) {
    return this.loansService.getBookLoanHistory(bookId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.loansService.findOne(id);
  }

  @Post('return')
  @HttpCode(HttpStatus.OK)
  returnBook(@Body() returnLoanDto: ReturnLoanDto) {
    return this.loansService.returnBook(
      returnLoanDto.loanId,
      returnLoanDto.finePaid,
    );
  }

  @Patch(':id/renew')
  renewLoan(
    @Param('id') id: string,
    @Query('days') days?: string,
  ) {
    return this.loansService.renewLoan(id, days ? parseInt(days, 10) : 14);
  }
}

