import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8787),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  /** Shared secret the iPhone app sends as a bearer token. One user until accounts exist. */
  APP_TOKEN: z.string().min(32, "APP_TOKEN must be at least 32 characters"),
  /** Postgres connection string. Optional until the assistant stores anything. */
  DATABASE_URL: z.url().optional(),
  /** Needed from Phase 2, when the assistant endpoints call the model. */
  ANTHROPIC_API_KEY: z.string().optional(),
  /** Requests per minute per client on /v1. */
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(60),
});

export type Env = z.infer<typeof schema>;

/** Parses and validates the environment once at startup. Fails fast with a readable message. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = schema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment: ${issues}`);
  }
  return result.data;
}
