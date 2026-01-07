import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
  ) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    // Check if ISBN already exists
    const existingBook = await this.findByIsbn(createBookDto.isbn);
    if (existingBook) {
      throw new ConflictException(`Book with ISBN ${createBookDto.isbn} already exists`);
    }

    const book = this.bookRepository.create({
      ...createBookDto,
      availableCopies: createBookDto.totalCopies,
    });

    return await this.bookRepository.save(book);
  }

  async findAll(): Promise<Book[]> {
    return await this.bookRepository.find();
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.bookRepository.findOne({ where: { id } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return book;
  }

  async findByIsbn(isbn: string): Promise<Book | null> {
    return await this.bookRepository.findOne({ where: { isbn } });
  }

  async search(query: string): Promise<Book[]> {
    const lowerQuery = query.toLowerCase();
    return await this.bookRepository
      .createQueryBuilder('book')
      .where(
        'LOWER(book.title) LIKE :query OR LOWER(book.author) LIKE :query OR LOWER(book.genre) LIKE :query',
        { query: `%${lowerQuery}%` },
      )
      .getMany();
  }

  async update(id: string, updateBookDto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);

    // If ISBN is being updated, check for conflicts
    if (updateBookDto.isbn && updateBookDto.isbn !== book.isbn) {
      const existingBook = await this.findByIsbn(updateBookDto.isbn);
      if (existingBook) {
        throw new ConflictException(`Book with ISBN ${updateBookDto.isbn} already exists`);
      }
    }

    // Calculate available copies if total copies changed
    if (updateBookDto.totalCopies !== undefined) {
      const loanedCopies = book.totalCopies - book.availableCopies;
      if (updateBookDto.totalCopies < loanedCopies) {
        throw new ConflictException(
          `Cannot reduce total copies below ${loanedCopies} (currently loaned out)`,
        );
      }
      book.availableCopies = updateBookDto.totalCopies - loanedCopies;
    }

    Object.assign(book, updateBookDto);
    return await this.bookRepository.save(book);
  }

  async remove(id: string): Promise<void> {
    const book = await this.findOne(id);
    if (book.totalCopies !== book.availableCopies) {
      throw new ConflictException('Cannot delete book with active loans');
    }
    await this.bookRepository.remove(book);
  }

  async updateAvailability(id: string, increment: number): Promise<Book> {
    const book = await this.findOne(id);
    const newAvailable = book.availableCopies + increment;

    if (newAvailable < 0) {
      throw new ConflictException('No copies available for loan');
    }
    if (newAvailable > book.totalCopies) {
      throw new ConflictException('Available copies cannot exceed total copies');
    }

    book.availableCopies = newAvailable;
    return await this.bookRepository.save(book);
  }

  async getAvailableBooks(): Promise<Book[]> {
    return await this.bookRepository
      .createQueryBuilder('book')
      .where('book.availableCopies > :count', { count: 0 })
      .getMany();
  }
}
