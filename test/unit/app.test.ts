import { describe, expect, it } from "vitest";
import { auth, testApp } from "../helpers.js";

describe("health", () => {
  it("is open and does not touch dependencies", async () => {
    const res = await testApp({}, async () => false).request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", version: "test" });
  });

  it("reports readiness from the dependency check", async () => {
    expect((await testApp({}, async () => true).request("/ready")).status).toBe(200);
    expect((await testApp({}, async () => false).request("/ready")).status).toBe(503);
    expect((await testApp({}, async () => Promise.reject(new Error("down"))).request("/ready")).status).toBe(503);
  });
});

describe("request context", () => {
  it("adds a request id and security headers", async () => {
    const res = await testApp().request("/health");
    expect(res.headers.get("x-request-id")).toMatch(/[0-9a-f-]{36}/);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("keeps a well formed incoming request id", async () => {
    const res = await testApp().request("/health", { headers: { "x-request-id": "abc12345" } });
    expect(res.headers.get("x-request-id")).toBe("abc12345");
  });
});

describe("auth", () => {
  it("rejects a missing token as problem json", async () => {
    const res = await testApp().request("/v1/me");
    expect(res.status).toBe(401);
    expect(res.headers.get("content-type")).toContain("application/problem+json");
    expect(await res.json()).toMatchObject({ status: 401, code: "unauthorized" });
  });

  it("rejects a wrong token of any length", async () => {
    for (const token of ["x", "x".repeat(40), "x".repeat(200)]) {
      const res = await testApp().request("/v1/me", { headers: { authorization: `Bearer ${token}` } });
      expect(res.status).toBe(401);
    }
  });

  it("accepts the app token", async () => {
    expect((await testApp().request("/v1/me", { headers: auth })).status).toBe(200);
  });
});

describe("rate limit", () => {
  it("returns 429 past the limit", async () => {
    const app = testApp({ RATE_LIMIT_PER_MINUTE: "2" });
    expect((await app.request("/v1/me", { headers: auth })).status).toBe(200);
    expect((await app.request("/v1/me", { headers: auth })).status).toBe(200);
    const res = await app.request("/v1/me", { headers: auth });
    expect(res.status).toBe(429);
    expect(res.headers.get("ratelimit-remaining")).toBe("0");
  });
});

describe("assistant", () => {
  const valid = {
    date: "2026-12-22",
    timezone: "Europe/Istanbul",
    blocks: [{ kind: "workout", title: "Push", start: "2026-12-22T18:00:00+03:00", end: "2026-12-22T19:00:00+03:00" }],
  };
  const post = (body: unknown) =>
    testApp().request("/v1/assistant/plan", {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });

  it("validates the body", async () => {
    const res = await post({ date: "yesterday" });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ code: "validation_failed" });
  });

  it("rejects a body that is not json", async () => {
    expect((await post("{nope")).status).toBe(400);
  });

  it("answers 501 for a valid request until Phase 2", async () => {
    expect((await post(valid)).status).toBe(501);
  });
});

describe("unknown routes", () => {
  it("answer problem json 404", async () => {
    const res = await testApp().request("/nope");
    expect(res.status).toBe(404);
    expect(await res.json()).toMatchObject({ code: "not_found" });
  });
});
