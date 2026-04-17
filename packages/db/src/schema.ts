import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

// Placeholder — real schema defined in F-007 (PRP-02)
export const _placeholder = pgTable("_placeholder", {
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
