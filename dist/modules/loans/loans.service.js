"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoansService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const loan_entity_1 = require("./entities/loan.entity");
const books_service_1 = require("../books/books.service");
const members_service_1 = require("../members/members.service");
let LoansService = class LoansService {
    constructor(loanRepository, booksService, membersService) {
        this.loanRepository = loanRepository;
        this.booksService = booksService;
        this.membersService = membersService;
        this.FINE_PER_DAY = 0.5;
        this.MAX_RENEWALS = 2;
    }
    async create(createLoanDto) {
        const book = await this.booksService.findOne(createLoanDto.bookId);
        const member = await this.membersService.findOne(createLoanDto.memberId);
        if (book.availableCopies <= 0) {
            throw new common_1.ConflictException(`Book "${book.title}" is not available for loan`);
        }
        if (!member.canBorrow()) {
            throw new common_1.ConflictException(`Member "${member.fullName}" cannot borrow books. ` +
                `Status: ${member.membershipStatus}, Books: ${member.currentBooksCount}/${member.maxBooksAllowed}`);
        }
        const existingLoan = await this.findActiveLoanByBookAndMember(createLoanDto.bookId, createLoanDto.memberId);
        if (existingLoan) {
            throw new common_1.ConflictException('Member already has an active loan for this book');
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
            status: loan_entity_1.LoanStatus.ACTIVE,
        });
        const savedLoan = await this.loanRepository.save(loan);
        await this.booksService.updateAvailability(book.id, -1);
        await this.membersService.updateBooksCount(member.id, 1);
        return savedLoan;
    }
    async findAll() {
        return await this.loanRepository.find();
    }
    async findOne(id) {
        const loan = await this.loanRepository.findOne({ where: { id } });
        if (!loan) {
            throw new common_1.NotFoundException(`Loan with ID ${id} not found`);
        }
        return loan;
    }
    async findActiveLoanByBookAndMember(bookId, memberId) {
        return await this.loanRepository.findOne({
            where: {
                bookId,
                memberId,
                status: loan_entity_1.LoanStatus.ACTIVE,
            },
        });
    }
    async findByMember(memberId) {
        return await this.loanRepository.find({
            where: { memberId },
            order: { loanDate: 'DESC' },
        });
    }
    async findByBook(bookId) {
        return await this.loanRepository.find({
            where: { bookId },
            order: { loanDate: 'DESC' },
        });
    }
    async getActiveLoans() {
        return await this.loanRepository.find({
            where: { status: loan_entity_1.LoanStatus.ACTIVE },
            order: { loanDate: 'DESC' },
        });
    }
    async getOverdueLoans() {
        const now = new Date();
        return await this.loanRepository.find({
            where: {
                status: loan_entity_1.LoanStatus.ACTIVE,
                dueDate: (0, typeorm_2.LessThan)(now),
            },
            order: { dueDate: 'ASC' },
        });
    }
    async returnBook(loanId, finePaid = 0) {
        const loan = await this.findOne(loanId);
        if (loan.status === loan_entity_1.LoanStatus.RETURNED) {
            throw new common_1.BadRequestException('Book has already been returned');
        }
        const fine = loan.calculateFine(this.FINE_PER_DAY);
        if (fine > 0 && finePaid < fine) {
            throw new common_1.BadRequestException(`Outstanding fine of $${fine.toFixed(2)} must be paid. Received: $${finePaid.toFixed(2)}`);
        }
        loan.returnDate = new Date();
        loan.status = loan_entity_1.LoanStatus.RETURNED;
        loan.fine = fine;
        const savedLoan = await this.loanRepository.save(loan);
        await this.booksService.updateAvailability(loan.bookId, 1);
        await this.membersService.updateBooksCount(loan.memberId, -1);
        return savedLoan;
    }
    async renewLoan(loanId, additionalDays = 14) {
        const loan = await this.findOne(loanId);
        if (loan.status !== loan_entity_1.LoanStatus.ACTIVE) {
            throw new common_1.BadRequestException('Only active loans can be renewed');
        }
        if (loan.renewalCount >= this.MAX_RENEWALS) {
            throw new common_1.ConflictException(`Maximum renewals (${this.MAX_RENEWALS}) reached for this loan`);
        }
        if (loan.isOverdue()) {
            throw new common_1.BadRequestException('Cannot renew an overdue loan. Please return and pay fines first.');
        }
        const newDueDate = new Date(loan.dueDate);
        newDueDate.setDate(newDueDate.getDate() + additionalDays);
        loan.dueDate = newDueDate;
        loan.renewalCount += 1;
        return await this.loanRepository.save(loan);
    }
    async getLoanStatistics() {
        const [totalLoans, activeLoans, returnedLoans] = await Promise.all([
            this.loanRepository.count(),
            this.loanRepository.count({ where: { status: loan_entity_1.LoanStatus.ACTIVE } }),
            this.loanRepository.count({ where: { status: loan_entity_1.LoanStatus.RETURNED } }),
        ]);
        const now = new Date();
        const overdueLoans = await this.loanRepository.count({
            where: {
                status: loan_entity_1.LoanStatus.ACTIVE,
                dueDate: (0, typeorm_2.LessThan)(now),
            },
        });
        const returnedLoansWithFines = await this.loanRepository.find({
            where: { status: loan_entity_1.LoanStatus.RETURNED },
            select: ['fine'],
        });
        const totalFinesCollected = returnedLoansWithFines.reduce((sum, loan) => sum + Number(loan.fine), 0);
        return {
            totalLoans,
            activeLoans,
            overdueLoans,
            returnedLoans,
            totalFinesCollected,
        };
    }
    async getMemberLoanHistory(memberId) {
        await this.membersService.findOne(memberId);
        return await this.findByMember(memberId);
    }
    async getBookLoanHistory(bookId) {
        await this.booksService.findOne(bookId);
        return await this.findByBook(bookId);
    }
};
exports.LoansService = LoansService;
exports.LoansService = LoansService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(loan_entity_1.Loan)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        books_service_1.BooksService,
        members_service_1.MembersService])
], LoansService);
//# sourceMappingURL=loans.service.js.map