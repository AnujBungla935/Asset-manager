import { Router } from "express";
import { db, categoriesTable, jobsTable } from "@workspace/db";
import { eq, count, and } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import type { Request, Response } from "express";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    const jobCounts = await db
      .select({ category: jobsTable.category, cnt: count() })
      .from(jobsTable)
      .where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "active")))
      .groupBy(jobsTable.category);

    const countMap = new Map(jobCounts.map(r => [r.category, Number(r.cnt)]));

    res.json(cats.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      jobCount: countMap.get(c.name) ?? 0,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, slug, description, icon } = req.body;
    const [cat] = await db.insert(categoriesTable).values({ name, slug, description: description ?? null, icon: icon ?? null }).returning();
    res.status(201).json({ id: cat.id, name: cat.name, slug: cat.slug, description: cat.description, icon: cat.icon, jobCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Failed to create category");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const { name, slug, description, icon } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (slug !== undefined) updates.slug = slug;
    if (description !== undefined) updates.description = description;
    if (icon !== undefined) updates.icon = icon;
    const [cat] = await db.update(categoriesTable).set(updates).where(eq(categoriesTable.id, id)).returning();
    if (!cat) { res.status(404).json({ error: "Category not found" }); return; }
    res.json({ id: cat.id, name: cat.name, slug: cat.slug, description: cat.description, icon: cat.icon, jobCount: 0 });
  } catch (err) {
    req.log.error({ err }, "Failed to update category");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete category");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
