import { Router } from "express";
import { db, newsletterTable } from "@workspace/db";
import type { Request, Response } from "express";

const router = Router();

router.post("/subscribe", async (req: Request, res: Response) => {
  try {
    const { email, preferredCategory } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    await db
      .insert(newsletterTable)
      .values({ email: email.toLowerCase(), preferredCategory: preferredCategory ?? null })
      .onConflictDoNothing();

    res.json({ subscribed: true, message: "Successfully subscribed to job alerts!" });
  } catch (err) {
    req.log.error({ err }, "Newsletter subscription failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
