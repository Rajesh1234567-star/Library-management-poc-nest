import { Repository } from 'typeorm';
import { Loan } from './entities/loan.entity';
import { CreateLoanDto } from './dto/create-loan.dto';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';
export declare class LoansService {
    private readonly loanRepository;
    private readonly booksService;
    private readonly membersService;
    private readonly FINE_PER_DAY;
    private readonly MAX_RENEWALS;
    constructor(loanRepository: Repository<Loan>, booksService: BooksService, membersService: MembersService);
    create(createLoanDto: CreateLoanDto): Promise<Loan>;
    findAll(): Promise<Loan[]>;
    findOne(id: string): Promise<Loan>;
    findActiveLoanByBookAndMember(bookId: string, memberId: string): Promise<Loan | null>;
    findByMember(memberId: string): Promise<Loan[]>;
    findByBook(bookId: string): Promise<Loan[]>;
    getActiveLoans(): Promise<Loan[]>;
    getOverdueLoans(): Promise<Loan[]>;
    returnBook(loanId: string, finePaid?: number): Promise<Loan>;
    renewLoan(loanId: string, additionalDays?: number): Promise<Loan>;
    getLoanStatistics(): Promise<{
        totalLoans: number;
        activeLoans: number;
        overdueLoans: number;
        returnedLoans: number;
        totalFinesCollected: number;
    }>;
    getMemberLoanHistory(memberId: string): Promise<Loan[]>;
    getBookLoanHistory(bookId: string): Promise<Loan[]>;
}
