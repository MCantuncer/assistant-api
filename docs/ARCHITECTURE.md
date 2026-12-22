# Architecture

`assistant-api` is a small HTTP service. Phase 1 of the app runs fully on the phone, so today it only answers health checks and checks the app's token. In Phase 2 it holds the model key and runs the assistant, so the key never ships inside the app.

## Layout

```
src/
  index.ts              starts the server, graceful shutdown
  app.ts                builds the Hono app from its dependencies
  config/env.ts         environment schema (zod), validated once at startup
  lib/                  logger (pino), errors (AppError)
  http/                 middleware (request id and logging, auth, rate limit) and the error handler
  modules/<feature>/    routes and schemas per feature: health, assistant
  db/                   Drizzle schema, Postgres client, migration runner
drizzle/                generated SQL migrations
test/unit, test/integration
```

`createApp` takes its dependencies (env, logger, readiness check), so tests build the whole app in memory and call it with `app.request` without a network or a database.

## Conventions

- **Errors**: throw `AppError` for anything the client may see. Every error is answered as RFC 9457 problem details (`application/problem+json`) with a `code` and the `requestId`. Anything else is logged and answered as a plain 500.
- **Validation**: request bodies are parsed with zod schemas that live next to their routes.
- **Logging**: structured JSON with pino, one access line per request, the request id on every line, the authorization header redacted.
- **Auth**: `Authorization: Bearer <APP_TOKEN>` on `/v1`, compared in constant time. Replaced by per-device tokens if more than one person uses the app.
- **Security**: secure headers on every response, 1 MB body limit, a per-client rate limit on `/v1` (in memory; move to a shared store before scaling out).
- **Health**: `/health` is liveness and never touches dependencies; `/ready` checks Postgres.

## Data

Postgres through Drizzle. Change `src/db/schema.ts`, run `npm run db:generate` to write a migration into `drizzle/`, and commit it. Deploys run `npm run db:migrate` before the new version starts.

## Running

```sh
cp .env.example .env     # set APP_TOKEN
docker compose up db -d
npm run db:migrate:dev
npm run dev
```

Or the whole stack: `docker compose up --build`.
