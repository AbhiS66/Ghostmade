import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Write-only from the public website. Read briefs in the owner's Sites database.
export const projectBriefs = sqliteTable("project_briefs", {
  id: text("id").primaryKey(),
  receivedAt: integer("received_at", { mode: "timestamp" }).notNull(),
  email: text("email").notNull(),
  plan: text("plan").notNull(),
  project: text("project").notNull(),
  capHours: integer("cap_hours"),
  example: text("example"),
  extras: text("extras", { mode: "json" }).$type<string[]>().notNull(),
}, (t) => [index("brief_email_time_idx").on(t.email, t.receivedAt)]);
