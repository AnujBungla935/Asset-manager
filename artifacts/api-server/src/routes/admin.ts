import { Router } from "express";
import { db, jobsTable, resumesTable, usersTable, newsletterTable } from "@workspace/db";
import { eq, count, desc, sql } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import { runScraper } from "../lib/scraper";
import type { Request, Response } from "express";

const router = Router();

router.get("/analytics", requireAdmin, async (req: Request, res: Response) => {
  try {
    const [
      [{ totalJobs }],
      [{ activeJobs }],
      [{ totalResumes }],
      [{ totalUsers }],
      [{ totalSubscribers }],
      [{ pendingApprovals }],
      categoryStats,
    ] = await Promise.all([
      db.select({ totalJobs: count() }).from(jobsTable),
      db.select({ activeJobs: count() }).from(jobsTable).where(eq(jobsTable.status, "active")),
      db.select({ totalResumes: count() }).from(resumesTable),
      db.select({ totalUsers: count() }).from(usersTable),
      db.select({ totalSubscribers: count() }).from(newsletterTable).where(eq(newsletterTable.active, true)),
      db.select({ pendingApprovals: count() }).from(jobsTable).where(eq(jobsTable.approved, false)),
      db.select({ category: jobsTable.category, count: count() }).from(jobsTable).where(eq(jobsTable.approved, true)).groupBy(jobsTable.category).orderBy(desc(count())).limit(10),
    ]);

    const recentJobs = await db.select().from(jobsTable).orderBy(desc(jobsTable.createdAt)).limit(5);
    const recentResumes = await db.select().from(resumesTable).orderBy(desc(resumesTable.submittedAt)).limit(3);

    const recentActivity = [
      ...recentJobs.map(j => ({
        type: "job",
        label: `New job posted: ${j.title} at ${j.organization}`,
        time: j.createdAt?.toISOString() ?? "",
      })),
      ...recentResumes.map(r => ({
        type: "resume",
        label: `Resume submitted by ${r.name}`,
        time: r.submittedAt?.toISOString() ?? "",
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

    res.json({
      totalJobs: Number(totalJobs),
      activeJobs: Number(activeJobs),
      totalResumes: Number(totalResumes),
      totalUsers: Number(totalUsers),
      totalSubscribers: Number(totalSubscribers),
      pendingApprovals: Number(pendingApprovals),
      jobsByCategory: categoryStats.map(r => ({ category: r.category, count: Number(r.count) })),
      recentActivity,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get analytics");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/scrape", requireAdmin, async (req: Request, res: Response) => {
  try {
    const result = await runScraper();
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Scrape failed");
    res.status(500).json({ error: "Scrape failed" });
  }
});

export default router;
