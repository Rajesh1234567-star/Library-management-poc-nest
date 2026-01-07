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
exports.BooksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const book_entity_1 = require("./entities/book.entity");
let BooksService = class BooksService {
    constructor(bookRepository) {
        this.bookRepository = bookRepository;
    }
    async create(createBookDto) {
        const existingBook = await this.findByIsbn(createBookDto.isbn);
        if (existingBook) {
            throw new common_1.ConflictException(`Book with ISBN ${createBookDto.isbn} already exists`);
        }
        const book = this.bookRepository.create({
            ...createBookDto,
            availableCopies: createBookDto.totalCopies,
        });
        return await this.bookRepository.save(book);
    }
    async findAll() {
        return await this.bookRepository.find();
    }
    async findOne(id) {
        const book = await this.bookRepository.findOne({ where: { id } });
        if (!book) {
            throw new common_1.NotFoundException(`Book with ID ${id} not found`);
        }
        return book;
    }
    async findByIsbn(isbn) {
        return await this.bookRepository.findOne({ where: { isbn } });
    }
    async search(query) {
        const lowerQuery = query.toLowerCase();
        return await this.bookRepository
            .createQueryBuilder('book')
            .where('LOWER(book.title) LIKE :query OR LOWER(book.author) LIKE :query OR LOWER(book.genre) LIKE :query', { query: `%${lowerQuery}%` })
            .getMany();
    }
    async update(id, updateBookDto) {
        const book = await this.findOne(id);
        if (updateBookDto.isbn && updateBookDto.isbn !== book.isbn) {
            const existingBook = await this.findByIsbn(updateBookDto.isbn);
            if (existingBook) {
                throw new common_1.ConflictException(`Book with ISBN ${updateBookDto.isbn} already exists`);
            }
        }
        if (updateBookDto.totalCopies !== undefined) {
            const loanedCopies = book.totalCopies - book.availableCopies;
            if (updateBookDto.totalCopies < loanedCopies) {
                throw new common_1.ConflictException(`Cannot reduce total copies below ${loanedCopies} (currently loaned out)`);
            }
            book.availableCopies = updateBookDto.totalCopies - loanedCopies;
        }
        Object.assign(book, updateBookDto);
        return await this.bookRepository.save(book);
    }
    async remove(id) {
        const book = await this.findOne(id);
        if (book.totalCopies !== book.availableCopies) {
            throw new common_1.ConflictException('Cannot delete book with active loans');
        }
        await this.bookRepository.remove(book);
    }
    async updateAvailability(id, increment) {
        const book = await this.findOne(id);
        const newAvailable = book.availableCopies + increment;
        if (newAvailable < 0) {
            throw new common_1.ConflictException('No copies available for loan');
        }
        if (newAvailable > book.totalCopies) {
            throw new common_1.ConflictException('Available copies cannot exceed total copies');
        }
        book.availableCopies = newAvailable;
        return await this.bookRepository.save(book);
    }
    async getAvailableBooks() {
        return await this.bookRepository
            .createQueryBuilder('book')
            .where('book.availableCopies > :count', { count: 0 })
            .getMany();
    }
};
exports.BooksService = BooksService;
exports.BooksService = BooksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(book_entity_1.Book)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BooksService);
//# sourceMappingURL=books.service.js.map