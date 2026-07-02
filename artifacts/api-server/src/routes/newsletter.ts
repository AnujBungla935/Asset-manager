import { Router } from "express";
import { db, newsletterTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response } from "express";

const router = Router();

router.post("/subscribe", async (req: Request, res: Response) => {
  try {
    const { email, preferredCategory } = req.body;
    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    const normalized = email.toLowerCase().trim();
    await db
      .insert(newsletterTable)
      .values({ email: normalized, preferredCategory: preferredCategory ?? null, active: true })
      .onConflictDoUpdate({
        target: newsletterTable.email,
        set: { active: true, preferredCategory: preferredCategory ?? null },
      });

    res.json({ subscribed: true, message: "Successfully subscribed to job alerts!" });
  } catch (err) {
    req.log.error({ err }, "Newsletter subscription failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/unsubscribe", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    const normalized = email.toLowerCase().trim();
    await db
      .update(newsletterTable)
      .set({ active: false })
      .where(eq(newsletterTable.email, normalized));

    res.json({ unsubscribed: true, message: "Successfully unsubscribed from job alerts." });
  } catch (err) {
    req.log.error({ err }, "Newsletter unsubscription failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
