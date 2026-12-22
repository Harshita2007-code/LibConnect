# LibConnect

A university library management system with three roles: **Student**, **Faculty** and **Librarian**.
Members browse the catalogue, borrow, reserve, renew and read digital books; Librarians manage inventory, circulation, fines, requests, announcements, users and settings.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, Tailwind CSS 3, Recharts, lucide-react |
| Backend | Node.js (ES modules), Express 4, Mongoose 8, Zod (validation) |
| Database | MongoDB |
| Auth & security | JWT access + refresh tokens in HTTP-only cookies, bcrypt password hashing, role-based access control, Helmet, CORS, rate limiting |
| Uploads | Multer (book cover images) |
| Testing | Node's built-in test runner + Supertest |

## Prerequisites

- Node.js 18 or newer (Node 20+ recommended)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## Run it locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and set `MONGODB_URI` and two long random secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (at least 16 characters each; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).

```bash
npm run seed:dev     # optional: loads sample books, members and loans (development only)
npm run dev          # API on http://localhost:4000
```

Check it works: open http://localhost:4000/api/v1/health.

Sample member accounts and passwords come from `src/scripts/seedDev.js` (passwords can be overridden with `DEV_PASS_STUDENT`, `DEV_PASS_FACULTY`, `DEV_PASS_LIBRARIAN` in `.env`). The seed script refuses to run when `NODE_ENV=production`.

**Create a real Librarian account** (Librarians can never register publicly):

```bash
LIBRARIAN_NAME="Your Name" LIBRARIAN_EMAIL="you@college.edu" LIBRARIAN_PASSWORD="a-strong-password" npm run provision:librarian
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:4000/api/v1
npm run dev              # app on http://localhost:5173
```

Open http://localhost:5173 and sign in.

## Documentation

- [`docs/API.md`](docs/API.md) — every endpoint, who can call it, rate limits
- [`docs/DATABASE.md`](docs/DATABASE.md) — collections, fields, indexes, relationships
- [`docs/TESTING.md`](docs/TESTING.md) — how to test and the latest results
- [`plan.md`](plan.md) — remaining work and open decisions

## Roles at a glance

- **Student** — explore and search, borrow and renew, reserve, request new books, read digital books, StudyMate notes/flashcards/quizzes, reading lists, notifications.
- **Faculty** — everything a Student has, with longer loan periods and higher limits. Faculty accounts need Librarian approval before first sign-in (configurable in Settings).
- **Librarian** — inventory and copies, issue/return, fines, reservations queue, purchase requests, announcements, user approval/suspension, analytics, policy settings, administrative activity log.

## Useful commands

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API with auto-reload |
| backend | `npm start` | Start the API (production) |
| backend | `npm test` | Run API tests (needs MongoDB; uses separate `libconnect_test` databases) |
| backend | `npm run lint` | Syntax check of all backend files |
| backend | `npm run seed:dev` | Load development sample data |
| backend | `npm run provision:librarian` | Create the first Librarian account |
| frontend | `npm run dev` | Start the dev server |
| frontend | `npm run build` | Production build into `dist/` |
| frontend | `npm run lint` | Checks syntax, imports and undefined names |
| frontend | `npm test` | Runs frontend tests (Vitest) |

To run tests against another database, set `TEST_MONGODB_URI`.

## Project structure

```
backend/
  src/
    config/       environment + database setup
    controllers/  request handlers
    middleware/   authentication, role checks, validation, errors, uploads
    models/       Mongoose schemas (users, books, copies, loans, reservations, ...)
    routes/       API routes, mounted under /api/v1
    services/     business rules (circulation, reservations, fines, analytics, ...)
    scripts/      seed, librarian provisioning, lint check
    utils/        tokens, pagination, audit log, accession numbers
  tests/          API tests
frontend/
  src/
    components/   layout, route guard, shared UI
    context/      LibraryContext (app state, talks to the API)
    hooks/        useBasePath (role-aware links)
    pages/        public, student, faculty, librarian, shared
    services/     API client modules
docs/             API.md, DATABASE.md, TESTING.md, PROJECT_AUDIT.md
plan.md           remaining-work plan
```

## Configuration notes

- `COOKIE_SECURE=true` is required in production (HTTPS). Set `FRONTEND_URL` to your real frontend origin so CORS and cookies work.
- Rate limits are per IP; raise `API_RATE_LIMIT_MAX` if many people share one network address.
- If you run several API servers, set `SCHEDULER_ENABLED=false` on all but one so background maintenance runs once.
- `backend/.env.example` ships with placeholder secrets so it is safe to share. They work for local development, but the server **refuses to start in production** until you replace them with real random values (32+ characters, different from each other).
- Never commit `backend/.env`. Use different secrets in every environment.
- Password reset currently returns the reset token in non-production responses only; connect an email provider before going live (see `plan.md`).

## Status

Work in progress. See `plan.md` for what is done, what is still open and the decisions waiting on the project owner, and `docs/TESTING.md` for the latest test results.
