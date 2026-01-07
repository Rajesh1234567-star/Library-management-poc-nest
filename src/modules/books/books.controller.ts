import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { ParseUUIDPipe, RequestId, Public, ApiKeyGuard } from '../../common';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(ApiKeyGuard) // Custom Guard: API Key authentication
  create(@Body() createBookDto: CreateBookDto, @RequestId() requestId: string) {
    // Custom Decorator: RequestId
    return this.booksService.create(createBookDto);
  }

  @Get()
  @Public() // Custom Decorator: Mark as public (skip auth)
  findAll(@Query('search') search?: string) {
    if (search) {
      return this.booksService.search(search);
    }
    return this.booksService.findAll();
  }

  @Get('available')
  @Public()
  getAvailableBooks() {
    return this.booksService.getAvailableBooks();
  }

  @Get(':id')
  @Public()
  findOne(
    @Param('id', ParseUUIDPipe) id: string, // Custom Pipe: UUID validation
    @RequestId() requestId: string,
  ) {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(ApiKeyGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string, // Custom Pipe: UUID validation
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(ApiKeyGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    // Custom Pipe: UUID validation
    this.booksService.remove(id);
  }
}

