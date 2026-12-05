import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  const activeSpace = { id: 1, name: 'Quiet Study Room', isActive: true };
  const transaction = {
    booking: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };
  const prisma = {
    space: { findUnique: vi.fn() },
    $transaction: vi.fn(
      (callback: (transactionClient: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    ),
  };
  let service: BookingsService;

  beforeEach(async () => {
    vi.clearAllMocks();
    prisma.space.findUnique.mockResolvedValue(activeSpace);
    transaction.booking.findFirst.mockResolvedValue(null);
    transaction.booking.create.mockResolvedValue({ id: 10, space: activeSpace });

    const moduleRef = await Test.createTestingModule({
      providers: [BookingsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(BookingsService);
  });

  it('rejects invalid time ranges before accessing the database', async () => {
    await expect(
      service.create(7, {
        spaceId: 1,
        startTime: '2030-07-14T12:00:00.000Z',
        endTime: '2030-07-14T12:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.space.findUnique).not.toHaveBeenCalled();
  });

  it('rejects a time slot that overlaps an existing booking', async () => {
    transaction.booking.findFirst.mockResolvedValue({ id: 9 });

    await expect(
      service.create(7, {
        spaceId: 1,
        startTime: '2030-07-14T10:00:00.000Z',
        endTime: '2030-07-14T11:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(transaction.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking in a serializable transaction when the slot is free', async () => {
    const dto = {
      spaceId: 1,
      startTime: '2030-07-14T10:00:00.000Z',
      endTime: '2030-07-14T11:00:00.000Z',
    };

    await expect(service.create(7, dto)).resolves.toMatchObject({ id: 10 });

    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    expect(transaction.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: dto.spaceId,
        status: { not: 'CANCELLED' },
        startTime: { lt: new Date(dto.endTime) },
        endTime: { gt: new Date(dto.startTime) },
      },
      select: { id: true },
    });
  });

  it('rejects a missing or inactive space', async () => {
    prisma.space.findUnique.mockResolvedValue({ ...activeSpace, isActive: false });

    await expect(
      service.create(7, {
        spaceId: 1,
        startTime: '2030-07-14T10:00:00.000Z',
        endTime: '2030-07-14T11:00:00.000Z',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
