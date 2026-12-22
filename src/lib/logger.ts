import { type Logger, pino } from "pino";
import type { Env } from "../config/env.js";

export type { Logger };

export function createLogger(env: Pick<Env, "LOG_LEVEL" | "NODE_ENV">): Logger {
  return pino({
    level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
    base: { service: "assistant-api" },
    redact: { paths: ["req.headers.authorization", "*.apiKey", "*.token"], censor: "[redacted]" },
    ...(env.NODE_ENV === "development" ? { transport: { target: "pino-pretty" } } : {}),
  });
}
