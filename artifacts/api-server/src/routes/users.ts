import { Router } from "express";
import { db, usersTable, savedJobsTable, jobsTable, newsletterTable } from "@workspace/db";
import { eq } from "drizzle-orm";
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

router.patch("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, preferredCategory, alertsEnabled } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (preferredCategory !== undefined) updates.preferredCategory = preferredCategory || null;
    if (alertsEnabled !== undefined) updates.alertsEnabled = alertsEnabled;

    const [user] = await db
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, req.userId!))
      .returning();

    if (!user) { res.status(404).json({ error: "User not found" }); return; }

    // Sync newsletter subscription with alert preferences
    if (alertsEnabled !== undefined) {
      if (alertsEnabled) {
        await db
          .insert(newsletterTable)
          .values({
            email: user.email,
            preferredCategory: user.preferredCategory ?? null,
            active: true,
          })
          .onConflictDoUpdate({
            target: newsletterTable.email,
            set: {
              active: true,
              preferredCategory: user.preferredCategory ?? null,
            },
          });
      } else {
        await db
          .update(newsletterTable)
          .set({ active: false })
          .where(eq(newsletterTable.email, user.email));
      }
    } else if (preferredCategory !== undefined) {
      // If only category changed, keep alerts in sync
      await db
        .update(newsletterTable)
        .set({ preferredCategory: preferredCategory || null })
        .where(eq(newsletterTable.email, user.email));
    }

    res.json(formatUserFull(user));
  } catch (err) {
    req.log.error({ err }, "Failed to update user");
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

function formatUserFull(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt?.toISOString(),
    phone: user.phone,
    preferredCategory: user.preferredCategory,
    alertsEnabled: user.alertsEnabled,
  };
}

export default router;
