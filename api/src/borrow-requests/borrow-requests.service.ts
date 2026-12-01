import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    if (dto.bookId !== undefined && dto.bookIds !== undefined) {
      throw new BadRequestException('Provide either bookId or bookIds, not both.');
    }

    const bookIds = dto.bookIds ?? (dto.bookId === undefined ? [] : [dto.bookId]);
    if (bookIds.length === 0) {
      throw new BadRequestException('At least one book ID is required.');
    }

    const dueDate = new Date(Date.now() + LOAN_PERIOD_DAYS * MILLISECONDS_PER_DAY);
    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: bookIds } },
        select: { id: true },
      });
      if (books.length !== bookIds.length) {
        const foundIds = new Set(books.map((book) => book.id));
        const missingId = bookIds.find((bookId) => !foundIds.has(bookId));
        throw new NotFoundException(`Book with ID ${missingId} not found.`);
      }

      return Promise.all(
        bookIds.map((bookId) =>
          transaction.borrowRequest.create({
          data: { userId, bookId, dueDate },
          include: {
            book: { select: { id: true, title: true, author: true } },
          },
          }),
        ),
      );
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const borrowRequest = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!borrowRequest) {
      throw new NotFoundException(`Borrow request with ID ${id} not found.`);
    }

    if (borrowRequest.status === BorrowStatus.RETURNED && dto.status !== BorrowStatus.RETURNED) {
      throw new ConflictException('A returned borrow request cannot be reopened.');
    }

    if (dto.returnDate && dto.status !== BorrowStatus.RETURNED) {
      throw new BadRequestException('returnDate can only be provided when marking a book returned.');
    }

    const returnDate =
      dto.status === BorrowStatus.RETURNED
        ? dto.returnDate
          ? new Date(dto.returnDate)
          : new Date()
        : null;
    const fineAmount =
      returnDate && borrowRequest.dueDate
        ? calculateFine(borrowRequest.dueDate, returnDate, FINE_RATE_PER_DAY)
        : 0;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        returnDate,
        fineAmount,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true } },
      },
    });
  }
}
