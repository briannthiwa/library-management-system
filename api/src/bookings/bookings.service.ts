import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    if (
      !Number.isFinite(startTime.getTime()) ||
      !Number.isFinite(endTime.getTime()) ||
      endTime <= startTime
    ) {
      throw new BadRequestException('endTime must be later than startTime.');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space || !space.isActive) {
      throw new NotFoundException(`Active space with ID ${dto.spaceId} not found.`);
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const conflictingBooking = await transaction.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              status: { not: BookingStatus.CANCELLED },
              startTime: { lt: endTime },
              endTime: { gt: startTime },
            },
            select: { id: true },
          });

          if (conflictingBooking) {
            throw new ConflictException('The selected space is already booked for that time.');
          }

          return transaction.booking.create({
            data: { userId, spaceId: dto.spaceId, startTime, endTime },
            include: {
              space: true,
              user: { select: { id: true, name: true, email: true } },
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('The selected space was booked concurrently. Try another time.');
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  findActiveSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}
