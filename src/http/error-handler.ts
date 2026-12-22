import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { ZodError } from "zod";
import { AppError, type Problem } from "../lib/errors.js";
import type { AppEnv } from "./types.js";

function problem(c: Context<AppEnv>, status: number, code: string, title: string, extra: Partial<Problem> = {}) {
  const body: Problem = { type: "about:blank", title, status, code, requestId: c.get("requestId"), ...extra };
  return c.body(JSON.stringify(body), status as never, { "Content-Type": "application/problem+json" });
}

export function onError(err: Error, c: Context<AppEnv>) {
  if (err instanceof AppError) {
    return problem(c, err.status, err.code, err.message, err.details ? { errors: err.details } : {});
  }
  if (err instanceof ZodError) {
    return problem(c, 400, "validation_failed", "The request is not valid.", { errors: err.issues });
  }
  if (err instanceof HTTPException) {
    return problem(c, err.status, "http_error", err.message || "Request failed.");
  }
  c.get("log")?.error({ err }, "unhandled error");
  return problem(c, 500, "internal", "Something went wrong.");
}

export function onNotFound(c: Context<AppEnv>) {
  return problem(c, 404, "not_found", "No such route.");
}
