import { Hono } from "hono";
import type { AppEnv } from "../../http/types.js";

export interface HealthDeps {
  version: string;
  /** Returns true when every dependency the service needs is reachable. */
  checkReady: () => Promise<boolean>;
}

/** Liveness (`/health`) never touches dependencies; readiness (`/ready`) does. */
export function healthRoutes({ version, checkReady }: HealthDeps) {
  return new Hono<AppEnv>()
    .get("/health", (c) => c.json({ status: "ok", version }))
    .get("/ready", async (c) => {
      const ready = await checkReady().catch(() => false);
      return c.json({ status: ready ? "ready" : "not_ready" }, ready ? 200 : 503);
    });
}
