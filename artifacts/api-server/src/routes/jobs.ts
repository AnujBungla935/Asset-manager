import { Router } from "express";
import { db, jobsTable, savedJobsTable } from "@workspace/db";
import { eq, and, like, ilike, or, desc, asc, count, sql } from "drizzle-orm";
import { requireAuth, requireAdmin, optionalAuth, type AuthRequest } from "../lib/auth";
import type { Response } from "express";

const router = Router();

router.get("/", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const search = String(req.query.search ?? "");
    const category = String(req.query.category ?? "");
    const location = String(req.query.location ?? "");
    const qualification = String(req.query.qualification ?? "");
    const sortBy = String(req.query.sortBy ?? "latest");
    const status = String(req.query.status ?? "active");

    const conditions = [];
    const approvedParam = String(req.query.approved ?? "true");
    const isAdmin = req.userRole === "admin";

    // Only admins may request unapproved jobs
    if (approvedParam === "false" && isAdmin) {
      conditions.push(eq(jobsTable.approved, false));
    } else if (approvedParam === "all" && isAdmin) {
      // no approved filter — show everything
    } else {
      conditions.push(eq(jobsTable.approved, true));
    }

    if (status !== "all") {
      conditions.push(eq(jobsTable.status, status));
    }
    if (search) {
      conditions.push(
        or(
          ilike(jobsTable.title, `%${search}%`),
          ilike(jobsTable.organization, `%${search}%`),
          ilike(jobsTable.department, `%${search}%`),
        )!
      );
    }
    if (category) conditions.push(ilike(jobsTable.category, `%${category}%`));
    if (location) conditions.push(ilike(jobsTable.location, `%${location}%`));
    if (qualification) conditions.push(ilike(jobsTable.qualification, `%${qualification}%`));

    const orderBy = sortBy === "deadline"
      ? asc(jobsTable.lastDate)
      : sortBy === "salary"
        ? desc(jobsTable.salaryMax)
        : desc(jobsTable.postedDate);

    const whereClause = conditions.length ? and(...conditions) : undefined;
    const [jobs, [{ total }]] = await Promise.all([
      db.select().from(jobsTable).where(whereClause).orderBy(orderBy).limit(limit).offset(offset),
      db.select({ total: count() }).from(jobsTable).where(whereClause),
    ]);

    res.json({
      jobs: jobs.map(formatJob),
      total: Number(total),
      page,
      limit,
      totalPages: Math.ceil(Number(total) / limit),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list jobs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/featured", async (req, res) => {
  try {
    const jobs = await db
      .select()
      .from(jobsTable)
      .where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "active")))
      .orderBy(desc(jobsTable.featured), desc(jobsTable.postedDate))
      .limit(12);
    res.json(jobs.map(formatJob));
  } catch (err) {
    req.log.error({ err }, "Failed to list featured jobs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [
      [{ totalJobs }],
      [{ activeJobs }],
      [{ expiredJobs }],
      [{ totalOrgs }],
      categoryStats,
      recentJobs,
    ] = await Promise.all([
      db.select({ totalJobs: count() }).from(jobsTable).where(eq(jobsTable.approved, true)),
      db.select({ activeJobs: count() }).from(jobsTable).where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "active"))),
      db.select({ expiredJobs: count() }).from(jobsTable).where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "expired"))),
      db.select({ totalOrgs: sql<number>`count(distinct ${jobsTable.organization})` }).from(jobsTable),
      db.select({ category: jobsTable.category, count: count() })
        .from(jobsTable)
        .where(eq(jobsTable.approved, true))
        .groupBy(jobsTable.category)
        .orderBy(desc(count())),
      db.select().from(jobsTable).where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "active"))).orderBy(desc(jobsTable.postedDate)).limit(5),
    ]);

    res.json({
      totalJobs: Number(totalJobs),
      activeJobs: Number(activeJobs),
      expiredJobs: Number(expiredJobs),
      totalOrganizations: Number(totalOrgs),
      jobsByCategory: categoryStats.map(r => ({ category: r.category, count: Number(r.count) })),
      recentJobs: recentJobs.map(formatJob),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get job stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, id));
    if (!job) { res.status(404).json({ error: "Job not found" }); return; }
    res.json(formatJob(job));
  } catch (err) {
    req.log.error({ err }, "Failed to get job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const data = req.body;
    const [job] = await db.insert(jobsTable).values({
      title: data.title,
      organization: data.organization,
      department: data.department ?? null,
      location: data.location,
      qualification: data.qualification ?? null,
      experience: data.experience ?? null,
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      salaryText: data.salaryText ?? null,
      lastDate: data.lastDate,
      applicationLink: data.applicationLink ?? null,
      officialWebsite: data.officialWebsite ?? null,
      notificationPdf: data.notificationPdf ?? null,
      category: data.category,
      totalVacancies: data.totalVacancies ?? null,
      description: data.description ?? null,
      featured: data.featured ?? false,
      approved: data.approved ?? false,
      status: "active",
    }).returning();
    res.status(201).json(formatJob(job));
  } catch (err) {
    req.log.error({ err }, "Failed to create job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const data = req.body;
    const updates: Record<string, unknown> = {};
    if (data.title !== undefined) updates.title = data.title;
    if (data.organization !== undefined) updates.organization = data.organization;
    if (data.department !== undefined) updates.department = data.department;
    if (data.location !== undefined) updates.location = data.location;
    if (data.qualification !== undefined) updates.qualification = data.qualification;
    if (data.experience !== undefined) updates.experience = data.experience;
    if (data.salaryMin !== undefined) updates.salaryMin = data.salaryMin;
    if (data.salaryMax !== undefined) updates.salaryMax = data.salaryMax;
    if (data.salaryText !== undefined) updates.salaryText = data.salaryText;
    if (data.lastDate !== undefined) updates.lastDate = data.lastDate;
    if (data.applicationLink !== undefined) updates.applicationLink = data.applicationLink;
    if (data.officialWebsite !== undefined) updates.officialWebsite = data.officialWebsite;
    if (data.notificationPdf !== undefined) updates.notificationPdf = data.notificationPdf;
    if (data.category !== undefined) updates.category = data.category;
    if (data.totalVacancies !== undefined) updates.totalVacancies = data.totalVacancies;
    if (data.description !== undefined) updates.description = data.description;
    if (data.featured !== undefined) updates.featured = data.featured;
    if (data.approved !== undefined) updates.approved = data.approved;
    if (data.status !== undefined) updates.status = data.status;

    const [job] = await db.update(jobsTable).set(updates).where(eq(jobsTable.id, id)).returning();
    if (!job) { res.status(404).json({ error: "Job not found" }); return; }
    res.json(formatJob(job));
  } catch (err) {
    req.log.error({ err }, "Failed to update job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(jobsTable).where(eq(jobsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/approve", requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [job] = await db.update(jobsTable).set({ approved: true }).where(eq(jobsTable.id, id)).returning();
    if (!job) { res.status(404).json({ error: "Job not found" }); return; }
    res.json(formatJob(job));
  } catch (err) {
    req.log.error({ err }, "Failed to approve job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/save", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const jobId = parseInt(String(req.params.id));
    if (isNaN(jobId)) { res.status(400).json({ error: "Invalid id" }); return; }
    const userId = req.userId!;
    await db.insert(savedJobsTable).values({ userId, jobId }).onConflictDoNothing();
    res.json({ saved: true });
  } catch (err) {
    req.log.error({ err }, "Failed to save job");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id/save", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const jobId = parseInt(String(req.params.id));
    if (isNaN(jobId)) { res.status(400).json({ error: "Invalid id" }); return; }
    const userId = req.userId!;
    await db.delete(savedJobsTable).where(and(eq(savedJobsTable.userId, userId), eq(savedJobsTable.jobId, jobId)));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to unsave job");
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatJob(job: typeof jobsTable.$inferSelect) {
  return {
    id: job.id,
    title: job.title,
    organization: job.organization,
    department: job.department,
    location: job.location,
    qualification: job.qualification,
    experience: job.experience,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryText: job.salaryText,
    lastDate: job.lastDate,
    applicationLink: job.applicationLink,
    officialWebsite: job.officialWebsite,
    notificationPdf: job.notificationPdf,
    category: job.category,
    postedDate: job.postedDate?.toISOString(),
    status: job.status,
    approved: job.approved,
    featured: job.featured,
    totalVacancies: job.totalVacancies,
    description: job.description,
    source: job.source,
  };
}

export default router;
