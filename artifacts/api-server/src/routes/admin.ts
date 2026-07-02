import { Router } from "express";
import { db, jobsTable, resumesTable, usersTable, newsletterTable } from "@workspace/db";
import { eq, count, desc, ilike, or } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import { runScraper } from "../lib/scraper";
import { hashPassword } from "../lib/auth";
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
      db.select({ category: jobsTable.category, count: count() })
        .from(jobsTable).where(eq(jobsTable.approved, true))
        .groupBy(jobsTable.category).orderBy(desc(count())).limit(10),
    ]);

    const recentJobs = await db.select().from(jobsTable).orderBy(desc(jobsTable.createdAt)).limit(5);
    const recentResumes = await db.select().from(resumesTable).orderBy(desc(resumesTable.submittedAt)).limit(3);

    const recentActivity = [
      ...recentJobs.map(j => ({ type: "job", label: `New job posted: ${j.title} at ${j.organization}`, time: j.createdAt?.toISOString() ?? "" })),
      ...recentResumes.map(r => ({ type: "resume", label: `Resume submitted by ${r.name}`, time: r.submittedAt?.toISOString() ?? "" })),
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

router.get("/users", requireAdmin, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const search = String(req.query.search ?? "");

    const condition = search
      ? or(ilike(usersTable.name, `%${search}%`), ilike(usersTable.email, `%${search}%`))
      : undefined;

    const [users, [{ total }]] = await Promise.all([
      db.select({
        id: usersTable.id,
        email: usersTable.email,
        name: usersTable.name,
        role: usersTable.role,
        emailVerified: usersTable.emailVerified,
        createdAt: usersTable.createdAt,
        phone: usersTable.phone,
        preferredCategory: usersTable.preferredCategory,
        alertsEnabled: usersTable.alertsEnabled,
      }).from(usersTable).where(condition).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset),
      db.select({ total: count() }).from(usersTable).where(condition),
    ]);

    res.json({
      users: users.map(u => ({ ...u, createdAt: u.createdAt?.toISOString() })),
      total: Number(total),
      page,
      limit,
      totalPages: Math.ceil(Number(total) / limit),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list users");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/users/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const { role, name } = req.body;
    const updates: Record<string, unknown> = {};
    if (role !== undefined) updates.role = role;
    if (name !== undefined) updates.name = name;

    const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
    if (!user) { res.status(404).json({ error: "User not found" }); return; }

    res.json({
      id: user.id, email: user.email, name: user.name, role: user.role,
      emailVerified: user.emailVerified, createdAt: user.createdAt?.toISOString(),
      phone: user.phone, preferredCategory: user.preferredCategory, alertsEnabled: user.alertsEnabled,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update user");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/users/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete user");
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
