import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

const token = "t".repeat(40);
const app = createApp(loadConfig({ APP_TOKEN: token }));

describe("assistant-api", () => {
  it("reports health without auth", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
  });

  it("rejects /v1 without a token", async () => {
    expect((await app.request("/v1/me")).status).toBe(401);
  });

  it("rejects a wrong token", async () => {
    const res = await app.request("/v1/me", { headers: { authorization: `Bearer ${"x".repeat(40)}` } });
    expect(res.status).toBe(401);
  });

  it("accepts the app token", async () => {
    const res = await app.request("/v1/me", { headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(200);
  });

  it("says the assistant is not ready yet", async () => {
    const res = await app.request("/v1/assistant/plan", { method: "POST", headers: { authorization: `Bearer ${token}` } });
    expect(res.status).toBe(501);
  });

  it("refuses a short APP_TOKEN", () => {
    expect(() => loadConfig({ APP_TOKEN: "short" })).toThrow();
  });
});
