import { createMiddleware } from "hono/factory";
import { AppError } from "../../lib/errors.js";
import type { AppEnv } from "../types.js";

/**
 * Fixed-window limit per client, in memory. Enough for one instance and one user;
 * move to a shared store before running more than one instance.
 */
export function rateLimit(perMinute: number, now: () => number = Date.now) {
  const windows = new Map<string, { start: number; count: number }>();
  return createMiddleware<AppEnv>(async (c, next) => {
    const key = c.req.header("authorization") ?? c.req.header("x-forwarded-for") ?? "anonymous";
    const t = now();
    const current = windows.get(key);
    const window = current && t - current.start < 60_000 ? current : { start: t, count: 0 };
    window.count += 1;
    windows.set(key, window);
    c.header("RateLimit-Limit", String(perMinute));
    c.header("RateLimit-Remaining", String(Math.max(perMinute - window.count, 0)));
    if (window.count > perMinute) throw AppError.tooManyRequests();
    await next();
  });
}
