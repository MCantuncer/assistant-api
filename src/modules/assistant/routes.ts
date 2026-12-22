import { Hono } from "hono";
import type { AppEnv } from "../../http/types.js";
import { AppError } from "../../lib/errors.js";
import { planRequest } from "./schemas.js";

/** The assistant joins in Phase 2. The route validates input now so the contract is fixed early. */
export function assistantRoutes() {
  return new Hono<AppEnv>().post("/plan", async (c) => {
    const body = await c.req.json().catch(() => {
      throw AppError.badRequest("Body must be JSON.");
    });
    planRequest.parse(body);
    throw AppError.notImplemented("The assistant joins in Phase 2.");
  });
}
