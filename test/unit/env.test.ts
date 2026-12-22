import { describe, expect, it } from "vitest";
import { loadEnv } from "../../src/config/env.js";

describe("loadEnv", () => {
  it("applies defaults", () => {
    const env = loadEnv({ APP_TOKEN: "x".repeat(32) });
    expect(env.PORT).toBe(8787);
    expect(env.NODE_ENV).toBe("development");
    expect(env.RATE_LIMIT_PER_MINUTE).toBe(60);
  });

  it("refuses a short token with a readable message", () => {
    expect(() => loadEnv({ APP_TOKEN: "short" })).toThrow(/APP_TOKEN/);
  });

  it("refuses a malformed database url", () => {
    expect(() => loadEnv({ APP_TOKEN: "x".repeat(32), DATABASE_URL: "not a url" })).toThrow(/DATABASE_URL/);
  });
});
