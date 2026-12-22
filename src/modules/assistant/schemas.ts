import { z } from "zod";

/** What the app sends when it asks for a plan of the day. Shape agreed now, used from Phase 2. */
export const planRequest = z.object({
  date: z.iso.date(),
  timezone: z.string().min(1).max(64),
  blocks: z
    .array(
      z.object({
        kind: z.enum(["workout", "meal", "meeting", "focus"]),
        title: z.string().max(200),
        start: z.iso.datetime({ offset: true }),
        end: z.iso.datetime({ offset: true }),
      }),
    )
    .max(100),
});

export type PlanRequest = z.infer<typeof planRequest>;
