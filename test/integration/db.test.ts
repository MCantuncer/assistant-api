import { describe, expect, it } from "vitest";
import { createDb } from "../../src/db/client.js";

const url = process.env.DATABASE_URL;

describe.skipIf(!url)("database", () => {
  it("answers a ping", async () => {
    const database = createDb(url as string);
    await expect(database.ping()).resolves.toBe(true);
    await database.close();
  });
});
