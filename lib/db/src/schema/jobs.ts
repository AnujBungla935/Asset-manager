import { pgTable, text, serial, timestamp, boolean, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  department: text("department"),
  location: text("location").notNull(),
  qualification: text("qualification"),
  experience: text("experience"),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  salaryText: text("salary_text"),
  lastDate: date("last_date", { mode: "string" }).notNull(),
  applicationLink: text("application_link"),
  officialWebsite: text("official_website"),
  notificationPdf: text("notification_pdf"),
  category: text("category").notNull(),
  status: text("status").notNull().default("active"),
  approved: boolean("approved").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  totalVacancies: integer("total_vacancies"),
  description: text("description"),
  source: text("source"),
  postedDate: timestamp("posted_date", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
