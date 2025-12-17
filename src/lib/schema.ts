import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),

  // User input prompt
  prompt: text("prompt").notNull(),

  // AI generated HTML for live preview
  ai_html: text("ai_html").notNull(),

  // Created time
  created_at: timestamp("created_at").defaultNow(),
});
