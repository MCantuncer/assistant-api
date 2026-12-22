import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import type { Env } from "./config/env.js";
import { onError, onNotFound } from "./http/error-handler.js";
import { requireAppToken } from "./http/middleware/auth.js";
import { rateLimit } from "./http/middleware/rate-limit.js";
import { requestContext } from "./http/middleware/request-context.js";
import type { AppEnv } from "./http/types.js";
import { AppError } from "./lib/errors.js";
import type { Logger } from "./lib/logger.js";
import { assistantRoutes } from "./modules/assistant/routes.js";
import { healthRoutes } from "./modules/health/routes.js";

export interface AppDeps {
  env: Env;
  logger: Logger;
  version: string;
  checkReady: () => Promise<boolean>;
}

export function createApp({ env, logger, version, checkReady }: AppDeps) {
  const app = new Hono<AppEnv>();

  app.use("*", requestContext(logger));
  app.use("*", secureHeaders());
  app.use(
    "*",
    bodyLimit({
      maxSize: 1024 * 1024,
      onError: () => {
        throw new AppError(413, "payload_too_large", "Body is larger than 1 MB.");
      },
    }),
  );

  app.route("/", healthRoutes({ version, checkReady }));

  const v1 = new Hono<AppEnv>();
  v1.use("*", rateLimit(env.RATE_LIMIT_PER_MINUTE));
  v1.use("*", requireAppToken(env.APP_TOKEN));
  v1.get("/me", (c) => c.json({ user: "owner" }));
  v1.route("/assistant", assistantRoutes());
  app.route("/v1", v1);

  app.onError(onError);
  app.notFound(onNotFound);
  return app;
}
