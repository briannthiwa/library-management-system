import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

describe('BooksService reviews', () => {
  const prisma = {
    book: { findUnique: vi.fn() },
    review: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };
  let service: BooksService;

  beforeEach(async () => {
    vi.clearAllMocks();
    prisma.book.findUnique.mockResolvedValue({ id: 3 });
    prisma.review.findUnique.mockResolvedValue(null);
    prisma.review.create.mockResolvedValue({
      id: 12,
      bookId: 3,
      userId: 7,
      rating: 4,
      comment: 'Good read',
      user: { id: 7, name: 'Patron', role: 'PATRON' },
    });

    const moduleRef = await Test.createTestingModule({
      providers: [BooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(BooksService);
  });

  it('creates a review with the authenticated patron and normalized comment', async () => {
    await expect(
      service.createReview(3, 7, { rating: 4, comment: '  Good read  ' }),
    ).resolves.toMatchObject({ rating: 4, userId: 7 });

    expect(prisma.review.create).toHaveBeenCalledWith({
      data: { bookId: 3, userId: 7, rating: 4, comment: 'Good read' },
      include: { user: { select: { id: true, name: true, role: true } } },
    });
  });

  it('stores an omitted or blank comment as null', async () => {
    await service.createReview(3, 7, { rating: 5, comment: '   ' });

    expect(prisma.review.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ comment: null }),
      }),
    );
  });

  it('rejects a second review from the same patron', async () => {
    prisma.review.findUnique.mockResolvedValue({ id: 12 });

    await expect(
      service.createReview(3, 7, { rating: 5 }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prisma.review.create).not.toHaveBeenCalled();
  });

  it('does not allow reviews for a missing book', async () => {
    prisma.book.findUnique.mockResolvedValue(null);

    await expect(
      service.createReview(999, 7, { rating: 5 }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.review.findUnique).not.toHaveBeenCalled();
    expect(prisma.review.create).not.toHaveBeenCalled();
  });
});
