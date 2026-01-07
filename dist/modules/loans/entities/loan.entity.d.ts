import { Book } from '../../books/entities/book.entity';
import { Member } from '../../members/entities/member.entity';
export declare enum LoanStatus {
    ACTIVE = "active",
    RETURNED = "returned",
    OVERDUE = "overdue"
}
export declare class Loan {
    id: string;
    bookId: string;
    memberId: string;
    book: Book;
    member: Member;
    bookTitle: string;
    memberName: string;
    loanDate: Date;
    dueDate: Date;
    returnDate?: Date;
    status: LoanStatus;
    renewalCount: number;
    fine: number;
    createdAt: Date;
    updatedAt: Date;
    isOverdue(): boolean;
    calculateFine(finePerDay?: number): number;
}
