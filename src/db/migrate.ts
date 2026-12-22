import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { loadEnv } from "../config/env.js";

/** Applies pending migrations from ./drizzle. Run before starting a new version. */
const env = loadEnv();
if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required to migrate.");
const sql = postgres(env.DATABASE_URL, { max: 1 });
await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
await sql.end();
process.stdout.write("migrations applied\n");
