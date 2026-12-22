import { createHash, timingSafeEqual } from "node:crypto";
import { createMiddleware } from "hono/factory";
import { AppError } from "../../lib/errors.js";
import type { AppEnv } from "../types.js";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Bearer token check in constant time. Hashing first makes lengths equal. */
export function requireAppToken(expected: string) {
  const expectedDigest = digest(expected);
  return createMiddleware<AppEnv>(async (c, next) => {
    const header = c.req.header("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token || !timingSafeEqual(digest(token), expectedDigest)) {
      throw AppError.unauthorized();
    }
    await next();
  });
}
