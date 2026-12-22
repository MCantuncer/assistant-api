import { z } from "zod";

const Env = z.object({
  PORT: z.coerce.number().int().positive().default(8787),
  /** Shared secret the iPhone app sends as a bearer token. One user in Phase 1 and 2. */
  APP_TOKEN: z.string().min(32, "APP_TOKEN must be at least 32 characters"),
  /** Needed from Phase 2, when the assistant endpoint calls Claude. */
  ANTHROPIC_API_KEY: z.string().optional(),
});

export type Config = z.infer<typeof Env>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return Env.parse(env);
}
