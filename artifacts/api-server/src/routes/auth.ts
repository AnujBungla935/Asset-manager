import { Router } from "express";
import jwt from "jsonwebtoken";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, comparePassword, signToken } from "../lib/auth";
import { sendEmail } from "../lib/email";
import type { Request, Response } from "express";

const router = Router();
const JWT_SECRET = process.env.SESSION_SECRET ?? "dev-secret-change-in-production";
const SITE_URL = process.env.SITE_URL ?? "https://govtjobs.in";

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, name, phone } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: "Email, password, and name are required" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    if (existing) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }
    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(usersTable).values({
      email: email.toLowerCase(),
      passwordHash,
      name,
      phone: phone ?? null,
      role: "user",
      emailVerified: false,
    }).returning();

    const token = signToken(user.id, user.role);
    res.status(201).json({ user: formatUser(user), token });
  } catch (err) {
    req.log.error({ err }, "Registration failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const token = signToken(user.id, user.role);
    res.json({ user: formatUser(user), token });
  } catch (err) {
    req.log.error({ err }, "Login failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", async (_req: Request, res: Response) => {
  res.status(204).send();
});

router.post("/forgot-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));

    // Always return success to avoid email enumeration
    if (!user) {
      res.json({ message: "If that email is registered, you will receive a reset link shortly." });
      return;
    }

    const resetToken = jwt.sign(
      { userId: user.id, purpose: "password-reset" },
      JWT_SECRET,
      { expiresIn: "1h" }
    );
    const resetUrl = `${SITE_URL}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: "Reset your GovtJobs India password",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;">
          <h2 style="color:#1e3a8a;">Reset Your Password</h2>
          <p>Hi <strong>${user.name}</strong>,</p>
          <p>We received a request to reset your password. Click the button below to create a new password. This link expires in <strong>1 hour</strong>.</p>
          <a href="${resetUrl}" style="display:inline-block;background:#f97316;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:700;margin:16px 0;">Reset Password</a>
          <p style="color:#718096;font-size:13px;">If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.</p>
          <p style="color:#718096;font-size:12px;">Or copy this link: ${resetUrl}</p>
        </div>
      `,
      text: `Reset your password: ${resetUrl}\n\nThis link expires in 1 hour.`,
    });

    res.json({ message: "If that email is registered, you will receive a reset link shortly." });
  } catch (err) {
    req.log.error({ err }, "Forgot password failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      res.status(400).json({ error: "Token and new password are required" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }
    let payload: { userId: number; purpose: string };
    try {
      payload = jwt.verify(token, JWT_SECRET) as { userId: number; purpose: string };
    } catch {
      res.status(400).json({ error: "Invalid or expired reset token" });
      return;
    }
    if (payload.purpose !== "password-reset") {
      res.status(400).json({ error: "Invalid token" });
      return;
    }
    const passwordHash = await hashPassword(password);
    await db.update(usersTable).set({ passwordHash }).where(eq(usersTable.id, payload.userId));
    res.json({ message: "Password reset successful. You can now log in with your new password." });
  } catch (err) {
    req.log.error({ err }, "Reset password failed");
    res.status(500).json({ error: "Internal server error" });
  }
});

export function formatUser(user: typeof usersTable.$inferSelect) {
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
