import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
export declare class BooksController {
    private readonly booksService;
    constructor(booksService: BooksService);
    create(createBookDto: CreateBookDto, requestId: string): Promise<import(".").Book>;
    findAll(search?: string): Promise<import(".").Book[]>;
    getAvailableBooks(): Promise<import(".").Book[]>;
    findOne(id: string, requestId: string): Promise<import(".").Book>;
    update(id: string, updateBookDto: UpdateBookDto): Promise<import(".").Book>;
    remove(id: string): void;
}
