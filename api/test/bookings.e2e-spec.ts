import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Core API authorization (e2e)', () => {
  const originalJwtSecret = process.env.JWT_SECRET;
  const testJwtSecret = 'test-secret-with-more-than-thirty-two-characters';
  const space = { id: 1, name: 'Quiet Study Room', isActive: true };
  const transaction = {
    booking: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    space: { findUnique: vi.fn() },
    booking: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(
      (callback: (transactionClient: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    ),
  };
  let app: INestApplication;

  beforeEach(async () => {
    process.env.JWT_SECRET = testJwtSecret;
    vi.clearAllMocks();
    prisma.user.findUnique.mockImplementation(({ where }) =>
      Promise.resolve({
        id: where.id,
        email: where.id === 8 ? 'librarian@example.com' : 'patron@example.com',
        name: where.id === 8 ? 'Librarian' : 'Patron',
        role: where.id === 8 ? 'LIBRARIAN' : 'PATRON',
        createdAt: new Date('2030-01-01T00:00:00.000Z'),
      }),
    );
    prisma.user.create.mockResolvedValue({
      id: 9,
      email: 'newpatron@example.com',
      name: 'New Patron',
      role: 'PATRON',
      createdAt: new Date('2030-01-01T00:00:00.000Z'),
    });
    prisma.space.findUnique.mockResolvedValue(space);
    prisma.booking.findMany.mockResolvedValue([]);
    transaction.booking.findFirst.mockResolvedValue(null);
    transaction.booking.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: 10, ...data, space, user: { id: 7 } }),
    );

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  async function getAccessToken(userId: number) {
    return app.get(JwtService).signAsync({
      sub: userId,
      email: userId === 8 ? 'librarian@example.com' : 'patron@example.com',
      role: userId === 8 ? 'LIBRARIAN' : 'PATRON',
    });
  }

  it('rejects a booking request without authentication', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .send({
        spaceId: 1,
        startTime: '2030-07-14T10:00:00.000Z',
        endTime: '2030-07-14T11:00:00.000Z',
      })
      .expect(401);

    expect(prisma.space.findUnique).not.toHaveBeenCalled();
  });

  it('always registers a new account as a patron', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);

    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'newpatron@example.com',
        name: 'New Patron',
        password: 'secure-password',
        role: 'LIBRARIAN',
      })
      .expect(201);

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ role: 'PATRON' }),
      }),
    );
    expect(response.body.user.role).toBe('PATRON');
  });

  it('accepts an authenticated patron booking and persists its time range', async () => {
    const token = await getAccessToken(7);
    const startTime = '2030-07-14T10:00:00.000Z';
    const endTime = '2030-07-14T11:00:00.000Z';

    const response = await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ spaceId: 1, startTime, endTime })
      .expect(201);

    expect(response.body).toMatchObject({
      id: 10,
      spaceId: 1,
      startTime,
      endTime,
      space: { name: space.name },
    });
  });

  it('denies patrons access to the librarian booking list', async () => {
    const token = await getAccessToken(7);

    await request(app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    expect(prisma.booking.findMany).not.toHaveBeenCalled();
  });

  it('allows librarians to view the booking list', async () => {
    const token = await getAccessToken(8);

    await request(app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect([]);
  });
});
