import type { Logger } from "../lib/logger.js";

/** Variables every request carries through the Hono context. */
export interface AppVariables {
  requestId: string;
  log: Logger;
}

export interface AppEnv {
  Variables: AppVariables;
}
