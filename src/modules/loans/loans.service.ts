import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Loan, LoanStatus } from './entities/loan.entity';
import { CreateLoanDto } from './dto/create-loan.dto';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';

@Injectable()
export class LoansService {
  private readonly FINE_PER_DAY = 0.5; // $0.50 per day
  private readonly MAX_RENEWALS = 2;

  constructor(
    @InjectRepository(Loan)
    private readonly loanRepository: Repository<Loan>,
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  async create(createLoanDto: CreateLoanDto): Promise<Loan> {
    const book = await this.booksService.findOne(createLoanDto.bookId);
    const member = await this.membersService.findOne(createLoanDto.memberId);

    // Check if book is available
    if (book.availableCopies <= 0) {
      throw new ConflictException(`Book "${book.title}" is not available for loan`);
    }

    // Check if member can borrow
    if (!member.canBorrow()) {
      throw new ConflictException(
        `Member "${member.fullName}" cannot borrow books. ` +
          `Status: ${member.membershipStatus}, Books: ${member.currentBooksCount}/${member.maxBooksAllowed}`,
      );
    }

    // Check if member already has this book
    const existingLoan = await this.findActiveLoanByBookAndMember(
      createLoanDto.bookId,
      createLoanDto.memberId,
    );
    if (existingLoan) {
      throw new ConflictException('Member already has an active loan for this book');
    }

    const loanDays = createLoanDto.loanDays || 14;
    const loanDate = new Date();
    const dueDate = new Date(loanDate);
    dueDate.setDate(dueDate.getDate() + loanDays);

    const loan = this.loanRepository.create({
      bookId: book.id,
      memberId: member.id,
      bookTitle: book.title,
      memberName: member.fullName,
      loanDate,
      dueDate,
      status: LoanStatus.ACTIVE,
    });

    const savedLoan = await this.loanRepository.save(loan);

    // Update book availability and member's book count
    await this.booksService.updateAvailability(book.id, -1);
    await this.membersService.updateBooksCount(member.id, 1);

    return savedLoan;
  }

  async findAll(): Promise<Loan[]> {
    return await this.loanRepository.find();
  }

  async findOne(id: string): Promise<Loan> {
    const loan = await this.loanRepository.findOne({ where: { id } });
    if (!loan) {
      throw new NotFoundException(`Loan with ID ${id} not found`);
    }
    return loan;
  }

  async findActiveLoanByBookAndMember(
    bookId: string,
    memberId: string,
  ): Promise<Loan | null> {
    return await this.loanRepository.findOne({
      where: {
        bookId,
        memberId,
        status: LoanStatus.ACTIVE,
      },
    });
  }

  async findByMember(memberId: string): Promise<Loan[]> {
    return await this.loanRepository.find({
      where: { memberId },
      order: { loanDate: 'DESC' },
    });
  }

  async findByBook(bookId: string): Promise<Loan[]> {
    return await this.loanRepository.find({
      where: { bookId },
      order: { loanDate: 'DESC' },
    });
  }

  async getActiveLoans(): Promise<Loan[]> {
    return await this.loanRepository.find({
      where: { status: LoanStatus.ACTIVE },
      order: { loanDate: 'DESC' },
    });
  }

  async getOverdueLoans(): Promise<Loan[]> {
    const now = new Date();
    return await this.loanRepository.find({
      where: {
        status: LoanStatus.ACTIVE,
        dueDate: LessThan(now),
      },
      order: { dueDate: 'ASC' },
    });
  }

  async returnBook(loanId: string, finePaid: number = 0): Promise<Loan> {
    const loan = await this.findOne(loanId);

    if (loan.status === LoanStatus.RETURNED) {
      throw new BadRequestException('Book has already been returned');
    }

    const fine = loan.calculateFine(this.FINE_PER_DAY);
    if (fine > 0 && finePaid < fine) {
      throw new BadRequestException(
        `Outstanding fine of $${fine.toFixed(2)} must be paid. Received: $${finePaid.toFixed(2)}`,
      );
    }

    loan.returnDate = new Date();
    loan.status = LoanStatus.RETURNED;
    loan.fine = fine;

    const savedLoan = await this.loanRepository.save(loan);

    // Update book availability and member's book count
    await this.booksService.updateAvailability(loan.bookId, 1);
    await this.membersService.updateBooksCount(loan.memberId, -1);

    return savedLoan;
  }

  async renewLoan(loanId: string, additionalDays: number = 14): Promise<Loan> {
    const loan = await this.findOne(loanId);

    if (loan.status !== LoanStatus.ACTIVE) {
      throw new BadRequestException('Only active loans can be renewed');
    }

    if (loan.renewalCount >= this.MAX_RENEWALS) {
      throw new ConflictException(
        `Maximum renewals (${this.MAX_RENEWALS}) reached for this loan`,
      );
    }

    if (loan.isOverdue()) {
      throw new BadRequestException(
        'Cannot renew an overdue loan. Please return and pay fines first.',
      );
    }

    const newDueDate = new Date(loan.dueDate);
    newDueDate.setDate(newDueDate.getDate() + additionalDays);

    loan.dueDate = newDueDate;
    loan.renewalCount += 1;

    return await this.loanRepository.save(loan);
  }

  async getLoanStatistics(): Promise<{
    totalLoans: number;
    activeLoans: number;
    overdueLoans: number;
    returnedLoans: number;
    totalFinesCollected: number;
  }> {
    const [totalLoans, activeLoans, returnedLoans] = await Promise.all([
      this.loanRepository.count(),
      this.loanRepository.count({ where: { status: LoanStatus.ACTIVE } }),
      this.loanRepository.count({ where: { status: LoanStatus.RETURNED } }),
    ]);

    const now = new Date();
    const overdueLoans = await this.loanRepository.count({
      where: {
        status: LoanStatus.ACTIVE,
        dueDate: LessThan(now),
      },
    });

    const returnedLoansWithFines = await this.loanRepository.find({
      where: { status: LoanStatus.RETURNED },
      select: ['fine'],
    });

    const totalFinesCollected = returnedLoansWithFines.reduce(
      (sum, loan) => sum + Number(loan.fine),
      0,
    );

    return {
      totalLoans,
      activeLoans,
      overdueLoans,
      returnedLoans,
      totalFinesCollected,
    };
  }

  async getMemberLoanHistory(memberId: string): Promise<Loan[]> {
    // Verify member exists
    await this.membersService.findOne(memberId);
    return await this.findByMember(memberId);
  }

  async getBookLoanHistory(bookId: string): Promise<Loan[]> {
    // Verify book exists
    await this.booksService.findOne(bookId);
    return await this.findByBook(bookId);
  }
}
