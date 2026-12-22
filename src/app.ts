import { Hono } from "hono";
import { timingSafeEqual } from "node:crypto";
import type { Config } from "./config.js";

function sameToken(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Phase 1 runs fully on the phone. This service exists so the assistant's model
 * key never ships inside the app; the assistant endpoints arrive in Phase 2.
 */
export function createApp(config: Config) {
  const app = new Hono();

  app.get("/health", (c) => c.json({ ok: true, version: "0.1.0" }));

  app.use("/v1/*", async (c, next) => {
    const header = c.req.header("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token || !sameToken(token, config.APP_TOKEN)) {
      return c.json({ error: "unauthorized" }, 401);
    }
    await next();
  });

  app.get("/v1/me", (c) => c.json({ user: "owner" }));

  app.post("/v1/assistant/plan", (c) =>
    c.json({ error: "not_implemented", detail: "The assistant joins in Phase 2." }, 501),
  );

  return app;
}
