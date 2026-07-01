import { Router } from "express";
import { db, usersTable, savedJobsTable, jobsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { formatUser } from "./auth";
import type { Response } from "express";

const router = Router();

router.get("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch (err) {
    req.log.error({ err }, "Failed to get user");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me/saved-jobs", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const savedRows = await db
      .select({ job: jobsTable })
      .from(savedJobsTable)
      .innerJoin(jobsTable, eq(savedJobsTable.jobId, jobsTable.id))
      .where(eq(savedJobsTable.userId, req.userId!));

    res.json(savedRows.map(r => ({
      id: r.job.id,
      title: r.job.title,
      organization: r.job.organization,
      department: r.job.department,
      location: r.job.location,
      qualification: r.job.qualification,
      experience: r.job.experience,
      salaryMin: r.job.salaryMin,
      salaryMax: r.job.salaryMax,
      salaryText: r.job.salaryText,
      lastDate: r.job.lastDate,
      applicationLink: r.job.applicationLink,
      officialWebsite: r.job.officialWebsite,
      notificationPdf: r.job.notificationPdf,
      category: r.job.category,
      postedDate: r.job.postedDate?.toISOString(),
      status: r.job.status,
      approved: r.job.approved,
      featured: r.job.featured,
      totalVacancies: r.job.totalVacancies,
      description: r.job.description,
      source: r.job.source,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get saved jobs");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
