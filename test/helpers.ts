import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { createLogger } from "../src/lib/logger.js";

export const TOKEN = "t".repeat(40);

export function testApp(overrides: Record<string, string> = {}, checkReady = async () => true) {
  const env = loadEnv({ NODE_ENV: "test", APP_TOKEN: TOKEN, ...overrides });
  return createApp({ env, logger: createLogger(env), version: "test", checkReady });
}

export const auth = { authorization: `Bearer ${TOKEN}` };
