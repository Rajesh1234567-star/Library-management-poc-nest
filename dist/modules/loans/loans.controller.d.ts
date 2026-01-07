import { LoansService } from './loans.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';
export declare class LoansController {
    private readonly loansService;
    constructor(loansService: LoansService);
    create(createLoanDto: CreateLoanDto): Promise<import(".").Loan>;
    findAll(): Promise<import(".").Loan[]>;
    getActiveLoans(): Promise<import(".").Loan[]>;
    getOverdueLoans(): Promise<import(".").Loan[]>;
    getStatistics(): Promise<{
        totalLoans: number;
        activeLoans: number;
        overdueLoans: number;
        returnedLoans: number;
        totalFinesCollected: number;
    }>;
    getMemberLoans(memberId: string): Promise<import(".").Loan[]>;
    getBookLoans(bookId: string): Promise<import(".").Loan[]>;
    findOne(id: string): Promise<import(".").Loan>;
    returnBook(returnLoanDto: ReturnLoanDto): Promise<import(".").Loan>;
    renewLoan(id: string, days?: string): Promise<import(".").Loan>;
}
