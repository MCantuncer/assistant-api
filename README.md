# assistant-api

Small TypeScript service (Node 22, Hono) for the day-tracker app. Phase 1 of the app runs fully on the iPhone, so this service only has a health check and token auth today. In Phase 2 it gains the assistant endpoints that call Claude, so the model key never ships inside the app.

```sh
cp .env.example .env   # set APP_TOKEN (openssl rand -hex 32)
npm install
npm run dev            # http://localhost:8787/health
npm test
```

Routes: `GET /health` (open), `GET /v1/me` and `POST /v1/assistant/plan` (bearer `APP_TOKEN`; the plan route answers 501 until Phase 2).

Postgres and hosting are decided when Phase 2 starts.
