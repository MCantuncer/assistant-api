# assistant-api

Backend for the day-tracker app. Node 24, TypeScript, Hono, Postgres (Drizzle), pino.

Phase 1 of the app runs on the phone, so this service only has health checks and token auth today. The assistant endpoints arrive in Phase 2. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Quick start

```sh
cp .env.example .env          # set APP_TOKEN: openssl rand -hex 32
docker compose up db -d       # Postgres on :5432
npm ci
npm run db:migrate:dev
npm run dev                   # http://localhost:8787/health
```

## Scripts

| Script | Does |
| --- | --- |
| `npm run dev` | Run with reload |
| `npm run check` | Lint, typecheck and test |
| `npm run build` / `npm start` | Compile to `dist/` and run it |
| `npm run db:generate` | Write a migration from schema changes |
| `npm run db:migrate` | Apply migrations |

## Routes

| Route | Auth | |
| --- | --- | --- |
| `GET /health` | none | Liveness |
| `GET /ready` | none | Readiness, checks Postgres |
| `GET /v1/me` | bearer | Token check |
| `POST /v1/assistant/plan` | bearer | Validates input, answers 501 until Phase 2 |
