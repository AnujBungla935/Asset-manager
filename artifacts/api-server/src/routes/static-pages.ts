import { Router } from "express";
import type { Request, Response } from "express";
import { db, jobsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

const SITE_URL = process.env.SITE_URL ?? "https://govtjobs.in";

router.get("/robots.txt", (_req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/plain");
  res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin

Sitemap: ${SITE_URL}/api/sitemap.xml
`);
});

router.get("/sitemap.xml", async (req: Request, res: Response) => {
  try {
    const jobs = await db
      .select({ id: jobsTable.id, updatedAt: jobsTable.updatedAt })
      .from(jobsTable)
      .where(and(eq(jobsTable.approved, true), eq(jobsTable.status, "active")))
      .orderBy(desc(jobsTable.updatedAt))
      .limit(1000);

    const staticUrls: { loc: string; changefreq: string; priority: string; lastmod?: string }[] = [
      { loc: `${SITE_URL}/`, changefreq: "daily", priority: "1.0" },
      { loc: `${SITE_URL}/jobs`, changefreq: "hourly", priority: "0.9" },
      { loc: `${SITE_URL}/resume`, changefreq: "monthly", priority: "0.6" },
      { loc: `${SITE_URL}/about`, changefreq: "monthly", priority: "0.5" },
      { loc: `${SITE_URL}/contact`, changefreq: "monthly", priority: "0.5" },
      { loc: `${SITE_URL}/privacy`, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/terms`, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/disclaimer`, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/cookie-policy`, changefreq: "yearly", priority: "0.3" },
    ];

    const jobUrls = jobs.map(j => ({
      loc: `${SITE_URL}/jobs/${j.id}`,
      changefreq: "weekly",
      priority: "0.8",
      lastmod: j.updatedAt?.toISOString().split("T")[0] ?? "",
    }));

    const allUrls = [...staticUrls, ...jobUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.send(xml);
  } catch (err) {
    req.log.error({ err }, "Failed to generate sitemap");
    res.status(500).send("<?xml version='1.0'?><urlset/>");
  }
});

export default router;
