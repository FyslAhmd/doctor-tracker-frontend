# Doctor Tracker

Doctor Tracker is an administrative web application for managing hospital physicians, tracking patient assignments, and monitoring clinic activity. Administrators can sign in securely, browse and filter doctors across hospitals and specializations, manage patient caseloads and reassignments, and inspect registration trends and condition breakdowns from a live analytics dashboard.

Backend API repository: [FyslAhmd/doctor-tracker-backend](https://github.com/FyslAhmd/doctor-tracker-backend)

## Live Demo & Credentials

- **Frontend (Vercel):** `TBD (update after Vercel deployment)`
- **Backend API (Render):** `TBD (update after Render deployment)`
- **Demo Admin Email:** `admin@doctortracker.com`
- **Demo Admin Password:** `ChangeMe123!`

> Note: The backend runs on Render's free tier and spins down after 15 minutes of inactivity. If the first login or dashboard load pauses for ~30–50 seconds, the API instance is waking up; subsequent requests respond normally.

## Features

- **Authentication & Route Protection:** Admin login backed by JWT in an `httpOnly` cookie (`dt_token`), server-side route checks via Next.js 16 `src/proxy.ts`, and automatic redirect to `/login` on expired sessions.
- **Analytics Dashboard (`/dashboard`):**
  - Four KPI summary cards (Total Doctors, Total Patients, Active Specializations, Avg Patients per Doctor) with 30-day growth deltas.
  - Four dynamically loaded Recharts visualizations: Registration Trends (`7d` / `30d` / `12m` toggle), Top Doctors by Caseload, Patient Conditions breakdown, and Specialization distribution.
  - Per-widget error boundaries with independent retry buttons and a header Refresh control.
- **Doctors Directory (`/doctors` & `/doctors/[id]`):**
  - URL-synced search (debounced 300ms), specialization and hospital filters, date range filtering, sorting, and server-side pagination with `keepPreviousData`.
  - Create, edit, and delete doctors (with confirmation and cascade delete warning).
  - Doctor detail view with profile info and a nested patient list where admins can add new patients directly under that doctor or remove existing ones.
- **Patients Directory (`/patients`):**
  - URL-synced search and filters by condition, gender, assigned doctor, and registration date range.
  - Edit patient details, reassign patients between doctors (atomically updating both doctors' caseload counts), and optimistic delete with rollback on failure.
- **Responsive UI & Dark Mode:** Desktop sidebar + mobile drawer navigation, desktop tables that switch to card layouts on small viewports, keyboard skip-to-content navigation, and light/dark theme switching via `next-themes`.

## Tech Stack

| Area               | Technology                                                  | Why                                                                                                     |
| ------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router) + React 19                          | File-based routing, `/api/*` rewrite proxy to keep auth cookies first-party, route-level code splitting |
| Language           | TypeScript (strict)                                         | Shared API response types and Zod-inferred form models without `any`                                    |
| Styling & UI       | Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons | Consistent tokens for light/dark themes and accessible dialogs/selects/menus                            |
| Server State       | TanStack Query v5                                           | Caching, request deduplication, `keepPreviousData` pagination, and targeted cache invalidation          |
| Client State       | Zustand                                                     | Minimal store strictly for the authenticated admin user object                                          |
| Forms & Validation | React Hook Form + Zod v4                                    | Mirrors backend Zod constraints for instant client feedback                                             |
| Charts             | Recharts (`next/dynamic`, `ssr: false`)                     | Keeps chart bundle out of the initial page payload                                                      |
| HTTP Client        | Axios                                                       | Centralized `baseURL: '/api/v1'`, `withCredentials: true`, and global 401 session handling              |
| Backend            | Express 4, TypeScript, MongoDB Atlas, Mongoose 9            | See [doctor-tracker-backend](https://github.com/FyslAhmd/doctor-tracker-backend) for API details        |

## System Architecture

```mermaid
flowchart LR
  Browser["Browser (Next.js Client)"] -->|"Same-origin /api/v1/* + dt_token cookie"| NextProxy["Next.js Server (src/proxy.ts + rewrites)"]
  NextProxy -->|"Proxied HTTP request"| ExpressAPI["Express API (/api/v1)"]
  ExpressAPI -->|"Zod validation + JWT auth"| Services["Domain Services (Auth, Doctor, Patient, Dashboard)"]
  Services -->|"45s TTL cache (Dashboard)"| Cache["In-Memory Cache"]
  Services -->|"Indexed queries & $facet aggregations"| Atlas["MongoDB Atlas"]
```

**Request flow:**

1. Navigating to `/dashboard`, `/doctors`, or `/patients` hits `src/proxy.ts` first. If the `dt_token` cookie is missing, the request redirects to `/login?next=<path>`.
2. All client API calls go to `/api/v1/*` on the same origin. `next.config.ts` rewrites `/api/:path*` to `${BACKEND_URL}/api/:path*`, so browsers treat the `httpOnly` session cookie as first-party without third-party cookie restrictions.
3. Express validates inputs with Zod, checks JWT + `admin` role, runs indexed Mongoose queries or aggregations, and returns a normalized `{ success, data, meta }` JSON response.
4. TanStack Query caches responses on the client and invalidates affected queries (e.g., doctors, patients, and dashboard stats) whenever a mutation succeeds.

## Local Setup (Both Repositories)

### Prerequisites

- Node.js `>= 20` and `npm`
- A MongoDB Atlas cluster (or local MongoDB server)

### 1. Clone and run the backend

```bash
git clone https://github.com/FyslAhmd/doctor-tracker-backend.git
cd doctor-tracker-backend
npm install
cp .env.example .env
```

Edit `doctor-tracker-backend/.env` with your `MONGODB_URI` and a `JWT_SECRET` (at least 16 characters), then seed sample data (1 admin, 30 doctors across Dhaka hospitals, 300 patients) and start the API:

```bash
npm run seed
npm run dev
```

Optional: confirm all 10 core queries use MongoDB indexes with zero collection scans:

```bash
npm run verify:indexes
```

### 2. Clone and run the frontend

In a separate terminal:

```bash
git clone https://github.com/FyslAhmd/doctor-tracker-frontend.git
cd doctor-tracker-frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000/login` and sign in with `admin@doctortracker.com` / `ChangeMe123!` (or click **Fill Demo** on the login page).

### Environment Variables

**Frontend (`.env.local`)**

| Variable               | Default                 | Description                                                      |
| ---------------------- | ----------------------- | ---------------------------------------------------------------- |
| `BACKEND_URL`          | `http://localhost:5000` | Target Express API origin used by Next.js `/api/:path*` rewrites |
| `NEXT_PUBLIC_APP_NAME` | `Doctor Tracker`        | App name displayed in metadata and branding                      |

**Backend (`.env`)**

| Variable              | Example                   | Description                    |
| --------------------- | ------------------------- | ------------------------------ |
| `PORT`                | `5000`                    | API port                       |
| `MONGODB_URI`         | `mongodb+srv://...`       | MongoDB connection string      |
| `JWT_SECRET`          | `32+ char random string`  | Token signing secret           |
| `JWT_EXPIRES_IN`      | `1d`                      | Session duration               |
| `CLIENT_URL`          | `http://localhost:3000`   | Allowed CORS origin(s)         |
| `COOKIE_SECURE`       | `false`                   | Set `true` in production HTTPS |
| `SEED_ADMIN_EMAIL`    | `admin@doctortracker.com` | Seeded admin login             |
| `SEED_ADMIN_PASSWORD` | `ChangeMe123!`            | Seeded admin password          |

## API Overview

Full request/response schemas and query parameters are documented in [doctor-tracker-backend](https://github.com/FyslAhmd/doctor-tracker-backend).

| Group           | Endpoints                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Health          | `GET /api/v1/health`                                                                                      |
| Auth            | `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`                              |
| Doctors         | `GET/POST /api/v1/doctors`, `GET /api/v1/doctors/filters/options`, `GET/PATCH/DELETE /api/v1/doctors/:id` |
| Doctor Patients | `GET/POST /api/v1/doctors/:id/patients`, `DELETE /api/v1/doctors/:id/patients/:patientId`                 |
| Patients        | `GET /api/v1/patients`, `GET/PATCH/DELETE /api/v1/patients/:id`                                           |
| Dashboard       | `GET /api/v1/dashboard/{summary,patients-per-doctor,trends,conditions,specializations}`                   |

## Technical Decisions

### 1. Next.js Rewrite Proxy + `httpOnly` Cookie Auth vs. `localStorage` JWT

- **Context:** The frontend (Vercel) and backend (Render) live on different domains. Admin sessions need to survive page reloads and be readable by Next.js route protection without exposing tokens to client-side scripts.
- **Options Considered:**
  1. Store JWT in `localStorage` and send `Authorization: Bearer` directly to Render.
  2. Set a cross-site `SameSite=None; Secure` cookie directly from Render.
  3. Proxy `/api/*` through Next.js rewrites to Render and use a first-party `httpOnly` cookie (`dt_token`).
- **Decision:** Option 3 — route all frontend API traffic through `/api/:path*` in `next.config.ts` and issue an `httpOnly` cookie from Express.
- **Trade-offs:** Immune to token theft via XSS, avoids Safari/Chrome third-party cookie blocking, and lets `src/proxy.ts` redirect unauthenticated users before protected pages render. The trade-off is an extra hop through the Next.js server (~10–25ms) and needing `BACKEND_URL` configured at build/runtime on Vercel.

### 2. MongoDB Compound Indexes + Denormalized `patientCount` + Server-Side Pagination

- **Context:** Doctor and patient directories support multi-filter queries, text search, date ranges, and sorting by caseload, while dashboard charts aggregate across the same collections.
- **Options Considered:**
  1. Fetch full collections to the client and filter/sort in JavaScript.
  2. Run server-side queries with `$lookup` on `patients` to compute each doctor's patient count on every request.
  3. Use server-side pagination with query-aligned compound/text indexes and a denormalized `patientCount` field maintained atomically on writes.
- **Decision:** Option 3. Every list endpoint is paginated (`page`, `limit <= 50`) and backed by compound indexes (`{ specialization: 1, createdAt: -1 }`, `{ patientCount: -1, createdAt: -1 }`, `{ doctor: 1, createdAt: -1 }`, `{ condition: 1, createdAt: -1 }`, etc.).
- **Evidence:** Running `npm run verify:indexes` in the backend against MongoDB Atlas confirmed **10/10 queries execute via `IXSCAN` or `TEXT_MATCH` with `0 COLLSCANs` and `0ms` execution time**.
- **Trade-offs:** Fast list sorting and top-doctor rankings without cross-collection joins. The trade-off is keeping `patientCount` synchronized on every patient create, delete, doctor cascade-delete, and doctor reassignment inside the service layer.

### 3. TanStack Query + URL Search Params vs. Redux Toolkit

- **Context:** Nearly all application state is server-owned (doctors, patients, dashboard metrics) or filter state that users expect to persist across refresh and back/forward navigation.
- **Options Considered:**
  1. Store API lists, filters, and loading flags in Redux Toolkit + RTK Query.
  2. Keep server data in TanStack Query, filter/sort/page state in URL search params (`useSearchParams`), and only the current user profile in a tiny Zustand store.
- **Decision:** Option 2.
- **Trade-offs:** Shareable filter URLs, zero boilerplate reducers, automatic request deduplication, `keepPreviousData` during page switches, and instant optimistic rollback on patient deletion. If complex multi-step client-only workflows are added later, local state or Zustand slices can be added incrementally without touching server cache logic.

## Performance & Scalability

### Implemented Today

- **Database & API:** Server-side pagination/filtering/sorting, verified compound and text indexes, `.lean()` reads with explicit projections, `$facet` dashboard aggregations, gzip compression, connection pooling, and a 45-second dashboard TTL cache invalidated on writes.
- **Frontend:** 300ms debounced search inputs, TanStack Query caching with `keepPreviousData`, `next/dynamic` (`ssr: false`) code splitting for Recharts widgets, `React.memo` on table rows/components, `next/font` self-hosted fonts, and `next/image` optimization.

### Next Steps at Scale

- Switch list endpoints from offset pagination to cursor-based pagination (`createdAt` + `_id`) once collections exceed ~100k rows.
- Move dashboard caching and API rate-limiting state to Redis when scaling horizontally beyond one Express instance.
- Replace live 12-month trend aggregations with a pre-aggregated daily metrics collection updated asynchronously.
- Route analytics reads to MongoDB read replicas and shard `patients` by `{ doctor: 1, createdAt: 1 }` if write volume grows significantly.

## Available Scripts

| Script              | Description                                         |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Start Next.js dev server on `http://localhost:3000` |
| `npm run build`     | Build production bundle                             |
| `npm start`         | Start production server                             |
| `npm run typecheck` | Type-check TypeScript (`tsc --noEmit`)              |
| `npm run lint`      | Run ESLint                                          |
| `npm run format`    | Format files with Prettier                          |

## Screenshots

Store desktop and mobile captures under `docs/screenshots/` and uncomment the table below once deployed:

<!--
| View | Desktop | Mobile |
| --- | --- | --- |
| Login | ![Login Desktop](./docs/screenshots/login-desktop.png) | ![Login Mobile](./docs/screenshots/login-mobile.png) |
| Dashboard | ![Dashboard Desktop](./docs/screenshots/dashboard-desktop.png) | ![Dashboard Mobile](./docs/screenshots/dashboard-mobile.png) |
| Doctors | ![Doctors Desktop](./docs/screenshots/doctors-desktop.png) | ![Doctors Mobile](./docs/screenshots/doctors-mobile.png) |
| Doctor Details | ![Doctor Details Desktop](./docs/screenshots/doctor-detail-desktop.png) | ![Doctor Details Mobile](./docs/screenshots/doctor-detail-mobile.png) |
| Patients | ![Patients Desktop](./docs/screenshots/patients-desktop.png) | ![Patients Mobile](./docs/screenshots/patients-mobile.png) |
-->
