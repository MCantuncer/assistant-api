import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Audit trail of assistant requests: what was asked and when, never the content.
 * Filled from Phase 2.
 */
export const assistantRequests = pgTable("assistant_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull(),
  requestId: text("request_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
