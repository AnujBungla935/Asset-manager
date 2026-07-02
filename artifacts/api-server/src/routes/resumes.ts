import { Router } from "express";
import { db, resumesTable } from "@workspace/db";
import { eq, ilike, count, and } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import { sendResumeConfirmation, sendNewResumeAdminAlert } from "../lib/notifications";
import type { Request, Response } from "express";

const router = Router();

router.get("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1")));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"))));
    const offset = (page - 1) * limit;
    const category = String(req.query.category ?? "");

    const conditions = [];
    if (category) conditions.push(ilike(resumesTable.preferredCategory, `%${category}%`));

    const [resumes, [{ total }]] = await Promise.all([
      db.select().from(resumesTable)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(resumesTable.submittedAt)
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(resumesTable)
        .where(conditions.length ? and(...conditions) : undefined),
    ]);

    res.json({
      resumes: resumes.map(r => ({
        id: r.id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        qualification: r.qualification,
        skills: r.skills,
        preferredCategory: r.preferredCategory,
        preferredLocation: r.preferredLocation,
        resumeFileUrl: r.resumeFileUrl,
        resumeFileName: r.resumeFileName,
        submittedAt: r.submittedAt?.toISOString(),
      })),
      total: Number(total),
      page,
      limit,
      totalPages: Math.ceil(Number(total) / limit),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to list resumes");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email, phone, qualification, skills, preferredCategory, preferredLocation, resumeFileUrl, resumeFileName } = req.body;

    if (!name || !email || !phone) {
      res.status(400).json({ error: "Name, email, and phone are required" });
      return;
    }

    const [resume] = await db.insert(resumesTable).values({
      name,
      email,
      phone,
      qualification: qualification ?? null,
      skills: skills ?? null,
      preferredCategory: preferredCategory ?? null,
      preferredLocation: preferredLocation ?? null,
      resumeFileUrl: resumeFileUrl ?? null,
      resumeFileName: resumeFileName ?? null,
    }).returning();

    // Fire notifications asynchronously — don't block the HTTP response
    const adminEmail = process.env.ADMIN_EMAIL;
    Promise.all([
      sendResumeConfirmation(resume.name, resume.email),
      adminEmail
        ? sendNewResumeAdminAlert(resume.name, resume.email, adminEmail)
        : Promise.resolve(),
    ]).catch(err => req.log.error({ err }, "Resume notification dispatch failed"));

    res.status(201).json({
      id: resume.id,
      name: resume.name,
      email: resume.email,
      phone: resume.phone,
      qualification: resume.qualification,
      skills: resume.skills,
      preferredCategory: resume.preferredCategory,
      preferredLocation: resume.preferredLocation,
      resumeFileUrl: resume.resumeFileUrl,
      resumeFileName: resume.resumeFileName,
      submittedAt: resume.submittedAt?.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to submit resume");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/export", requireAdmin, async (req: Request, res: Response) => {
  try {
    const resumes = await db
      .select()
      .from(resumesTable)
      .orderBy(resumesTable.submittedAt);

    const headers = ["ID", "Name", "Email", "Phone", "Qualification", "Skills", "Preferred Category", "Preferred Location", "Resume File", "Submitted At"];

    function csvEscape(val: string | null | undefined): string {
      if (val == null) return "";
      const s = String(val);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    }

    const rows = resumes.map(r => [
      r.id,
      csvEscape(r.name),
      csvEscape(r.email),
      csvEscape(r.phone),
      csvEscape(r.qualification),
      csvEscape(r.skills),
      csvEscape(r.preferredCategory),
      csvEscape(r.preferredLocation),
      csvEscape(r.resumeFileName ?? r.resumeFileUrl),
      r.submittedAt?.toISOString() ?? "",
    ].join(","));

    const csv = [headers.join(","), ...rows].join("\n");
    const filename = `resumes-${new Date().toISOString().split("T")[0]}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send("\uFEFF" + csv); // BOM for Excel UTF-8 compatibility
  } catch (err) {
    req.log.error({ err }, "Failed to export resumes");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(resumesTable).where(eq(resumesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete resume");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
