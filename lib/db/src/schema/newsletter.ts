import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";

export const newsletterTable = pgTable("newsletter", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  preferredCategory: text("preferred_category"),
  active: boolean("active").notNull().default(true),
  subscribedAt: timestamp("subscribed_at", { withTimezone: true }).notNull().defaultNow(),
});

export type NewsletterSubscriber = typeof newsletterTable.$inferSelect;
