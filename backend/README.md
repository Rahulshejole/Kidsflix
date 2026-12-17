# KidsFlix Backend

Express + TypeScript API server providing a cached TMDB proxy, weighted movie recommendations, and Firebase Admin token/profile verification.

## Stack

- Node.js (>= 18) & Express 4
- TypeScript (`CommonJS` target compiled to `dist/`)
- Node fetch for TMDB API v3
- `node-cache` (in-memory TTL caching)
- `firebase-admin` (ID token verification & user profile management)
- `cors` & `dotenv`

## Setup & Commands

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Available scripts in `backend/package.json`:

- `npm run dev` — Run development server with `tsx watch src/server.ts`
- `npm run build` — Compile `src/` into `dist/` via `tsc`
- `npm start` — Run compiled server (`node dist/server.js`)
- `npm run type-check` — Type-check without emitting (`tsc --noEmit`)
- `npm run lint` — Lint `src/` with ESLint

## Environment Variables

See [`backend/.env.example`](.env.example):

- `PORT` (default `5000`)
- `NODE_ENV`
- `TMDB_API_KEY`
- `FRONTEND_URLS` / `FRONTEND_URL` (comma-separated `FRONTEND_URLS` or singular `FRONTEND_URL` allowed CORS origins; dev preserves `http://localhost:8080,http://localhost:8081`, while `NODE_ENV=production` restricts strictly to configured origins)
- `FIREBASE_PROJECT_ID` (for `/api/auth/*`)
- `FIREBASE_SERVICE_ACCOUNT_KEY` (JSON string, for `/api/auth/*`)

## API Routes

- `GET /health`
- `GET /api/tmdb/kids-movies`
- `GET /api/tmdb/movies-by-age?age=5+|7+|13+`
- `GET /api/tmdb/search?q=<query>`
- `GET /api/tmdb/movie/:id`
- `GET /api/tmdb/recommendations/:id`
- `GET /api/tmdb/trending?timeWindow=day|week`
- `POST /api/recommendations/personalized`
- `GET /api/recommendations/similar/:movieId`
- `GET /api/recommendations/batch?ids=...`
- `POST /api/auth/verify-token`
- `GET /api/auth/profile`
- `PUT /api/auth/profile`

## Deployment Files

- [`Dockerfile`](Dockerfile) — Multi-stage Node 18 Alpine container build
- [`render.yaml`](render.yaml) — Render web service configuration
