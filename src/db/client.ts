import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

export function createDb(url: string) {
  const sql = postgres(url, { max: 5, idle_timeout: 30, connect_timeout: 5 });
  const db = drizzle(sql, { schema });
  return {
    db,
    async ping() {
      await sql`select 1`;
      return true;
    },
    async close() {
      await sql.end({ timeout: 5 });
    },
  };
}

export type Database = ReturnType<typeof createDb>;
