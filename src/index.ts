import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { createDb } from "./db/client.js";
import { createLogger } from "./lib/logger.js";

const env = loadEnv();
const logger = createLogger(env);
const database = env.DATABASE_URL ? createDb(env.DATABASE_URL) : undefined;

const app = createApp({
  env,
  logger,
  version: process.env.npm_package_version ?? "0.1.0",
  checkReady: async () => (database ? database.ping() : true),
});

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  logger.info({ port: info.port }, "assistant-api listening");
});

/** Stop taking requests, finish the ones in flight, close the pool, exit. */
function shutdown(signal: string) {
  logger.info({ signal }, "shutting down");
  server.close(async () => {
    await database?.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
