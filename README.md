# Library Management System

A full-stack Library Management System featuring a **NestJS + Prisma + PostgreSQL** REST API, a **React + Vite + Tailwind CSS** patron catalog frontend, and a ready-to-import **Postman collection**.

---

## Purpose and SDG Alignment

This individual capstone supports **UN Sustainable Development Goal 4: Quality Education** by making a public library catalog, reading resources, and study-space reservations easier to discover and access.

## Features

### Backend (`api/`)
* **Authentication & RBAC:** JWT-based authentication (`POST /auth/register`, `POST /auth/login`) with `bcrypt` password hashing and role-based access control (`PATRON` and `LIBRARIAN`).
* **Catalog & Genre Management:** Full CRUD endpoints for books and genres, with librarian-only write protection and public read access.
* **Borrowing & Booking:** Authenticated patrons can request books and reserve active library spaces; librarians can review borrowing requests, apply return fines, and view bookings.
* **Search, Filtering & Pagination:** `GET /books` supports case-insensitive search across title and author, filtering by `genreId`, and pagination (`page`, `limit`).
* **Database & Seeding:** PostgreSQL schema managed via Prisma ORM (`User`, `Genre`, `Book`, `Review`), including migrations and a seed script with demo accounts and sample catalog data.
* **Validation & Rate Limiting:** Global `ValidationPipe` (`whitelist: true`, `transform: true`) and `@nestjs/throttler` protection (20 requests/minute globally; 5 requests/minute on `POST /auth/login`).
* **Advanced Feature — Conflict-Safe Space Reservations:** The API checks for overlapping bookings inside a serializable transaction, and the patron UI submits authenticated requests and reports conflicts.
* **Patron Reviews:** Authenticated patrons can rate books from 1–5 and optionally add a comment; each patron can review a book once.

### Frontend (`client/`)
* **Patron Catalog:** Responsive book catalog built with React 19, React Router, Axios, and Tailwind CSS v4.
* **Live Search, Filter & Sort:** Search by title or author, filter by genre pills, and sort results by recently added, title (A–Z / Z–A), or author (A–Z / Z–A).
* **Book Details & Reviews:** Dedicated book detail view (`/books/:id`) showing ISBN, publication year, genre, live copy availability, average rating, and patron reviews, with a sign-in gated review form.
* **Reading List:** Save books to a reducer-backed list persisted in browser localStorage.
* **Authentication & Space Booking:** Register and log in through the API; authenticated users can fill out the protected space booking request form.

## Individual Submission Status

This is an individual project; team roles, teammate reviews, and multiple contributors do not apply.

* **Live application:** Not deployed yet. Add the public client and API URLs here after deployment.
* **Screenshots:** Add current application screenshots under `docs/screenshots/` before submission.
* **Deployment notes:** See [`DEPLOYMENT.md`](DEPLOYMENT.md).
* **Individual contribution log:** See [`CONTRIBUTIONS.md`](CONTRIBUTIONS.md) and confirm the personal contribution summary before submitting.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | NestJS 12, TypeScript, Prisma 6, PostgreSQL, Passport JWT, `bcrypt`, `class-validator`, `@nestjs/throttler`, Vitest, Oxlint, Prettier |
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Vitest, Testing Library, Oxlint |
| **API Docs** | Postman Collection v2.1 (`docs/postman_collection.json`) |

---

## Project Structure

```text
library-management-system/
├── api/                        # NestJS REST API & Prisma ORM
│   ├── prisma/
│   │   ├── migrations/         # PostgreSQL migrations
│   │   ├── schema.prisma       # User, Genre, Book, and Review models
│   │   └── seed.ts             # Database seed script
│   ├── src/
│   │   ├── auth/               # JWT strategy, guards, roles, register/login
│   │   ├── bookings/           # Space reservations and conflict checks
│   │   ├── books/              # Books CRUD, search, filtering, pagination
│   │   ├── borrow-requests/    # Borrowing, returns, and fine calculation
│   │   ├── genres/             # Genres CRUD
│   │   ├── prisma/             # PrismaService & module
│   │   └── users/              # Authenticated user profile
│   ├── test/                   # End-to-end tests (Vitest + Supertest)
│   └── README.md               # Database & schema design notes
├── client/                     # React + Vite patron catalog web app
│   └── src/
│       ├── components/         # Navigation, protected routes, and catalog components
│       ├── context/            # Persisted reading list state
│       └── pages/              # Catalog, auth, reading list, and space booking pages
└── docs/
    └── postman_collection.json # Postman collection for all API endpoints
```

---

## Getting Started

### Prerequisites
* **Node.js** (v20+ recommended) & **npm**
* **PostgreSQL** database instance

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd library-management-system
```

### 2. Backend Setup (`api/`)

```bash
cd api
npm install
```

Create `api/.env` based on `api/.env.example`:

```bash
cp .env.example .env
```

Update `api/.env` with your PostgreSQL, JWT, and frontend origin settings:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
CLIENT_URL="http://localhost:5173"
PORT=3000
```

The API refuses to start without a `JWT_SECRET` of at least 32 characters. In production, set `CLIENT_URL` to the deployed frontend origin. Multiple comma-separated origins are supported.

Run database migrations, generate the Prisma client, and seed sample data:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

Start the API server (runs on `http://localhost:3000` by default):

```bash
npm run start:dev
```

### 3. Frontend Setup (`client/`)

In a new terminal from the repository root:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

`client/.env` defaults to:

```env
VITE_API_URL=http://localhost:3000
```

---

## Seeded Demo Accounts

Running `api/prisma/seed.ts` resets and populates sample genres, books, and two test users:

| Role | Email | Password |
| :--- | :--- | :--- |
| `LIBRARIAN` | `librarian@library.com` | `Librarian123!` |
| `PATRON` | `patron@library.com` | `Patron123!` |

> **Note:** Re-running the seed script clears existing `Review`, `Book`, `Genre`, and `User` records before inserting fresh sample data.

---

## API Reference

Base URL: `http://localhost:3000`

### Auth & Users
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new account (`PATRON` by default) and receive a JWT |
| `POST` | `/auth/login` | Public (5 req/min) | Authenticate and receive a JWT `access_token` |
| `GET` | `/users/profile` | Authenticated | Return the currently authenticated user's profile |

### Borrow Requests & Space Bookings
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/borrow-requests` | Authenticated | Request one book with `{ "bookId": 1 }` or multiple with `{ "bookIds": [1, 2] }`; each request receives a 14-day due date |
| `GET` | `/borrow-requests` | `LIBRARIAN` | List requests with patron and book details |
| `PATCH` | `/borrow-requests/:id` | `LIBRARIAN` | Update status; set `RETURNED` to record `returnDate` (optional ISO date) and calculate a $1/day late fine |
| `GET` | `/spaces` | Public | List active spaces available for booking |
| `POST` | `/bookings` | Authenticated | Book a space with `{ "spaceId": 1, "startTime": "<ISO date-time>", "endTime": "<ISO date-time>" }`; overlapping bookings are rejected |
| `GET` | `/bookings` | `LIBRARIAN` | View bookings with patron and space details |

### Genres
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/genres` | Public | List all genres |
| `GET` | `/genres/:id` | Public | Get a single genre by ID |
| `POST` | `/genres` | `LIBRARIAN` | Create a new genre |
| `PATCH` | `/genres/:id` | `LIBRARIAN` | Update a genre |
| `DELETE` | `/genres/:id` | `LIBRARIAN` | Delete a genre |

### Books
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/books` | Public | List books (`?genreId=&search=&page=1&limit=10`) |
| `GET` | `/books/:id` | Public | Get book details including genre and reviews |
| `GET` | `/books/:id/reviews/mine` | `PATRON` | Get the authenticated patron's review (`{ "review": null }` when not reviewed) |
| `POST` | `/books/:id/reviews` | `PATRON` | Add one review with `{ "rating": 1-5, "comment": "optional, max 1000 characters" }` |
| `POST` | `/books` | `LIBRARIAN` | Add a new book |
| `PATCH` | `/books/:id` | `LIBRARIAN` | Update book metadata or copies |
| `DELETE` | `/books/:id` | `LIBRARIAN` | Remove a book |

You can import [`docs/postman_collection.json`](docs/postman_collection.json) into Postman to test all endpoints interactively—login requests automatically populate the collection's `token` and `librarianToken` variables.

---

## Available Scripts

### Backend (`api/`)
* `npm run start:dev` — Start NestJS in watch mode
* `npm run build` — Compile TypeScript build output to `dist/`
* `npm run start:prod` — Run compiled production build (`node dist/main`)
* `npm test` — Run unit tests with Vitest
* `npm run test:e2e` — Run end-to-end tests with Vitest
* `npm run lint` — Lint `src/` and `test/` with Oxlint
* `npm run format` — Format code with Prettier

### Frontend (`client/`)
* `npm run dev` — Start Vite development server
* `npm run build` — Build production bundle to `dist/`
* `npm run preview` — Preview production build locally
* `npm run lint` — Lint with Oxlint
* `npm test` — Run frontend booking-form tests

---

## Database Schema Notes

See [`api/README.md`](api/README.md) for rationale on schema modeling decisions (e.g., normalized `Book` → `Genre` foreign-key relationships, unique constraints, and cascade rules for `Review`).
