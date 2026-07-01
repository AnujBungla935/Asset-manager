import { db, newsletterTable, jobsTable } from "@workspace/db";
import { eq, and, or, ilike, inArray } from "drizzle-orm";
import { sendEmail } from "./email";
import { logger } from "./logger";

const SITE_URL = process.env.SITE_URL ?? "https://govtjobs.in";
const SITE_NAME = "GovtJobs India";

function jobCardHtml(job: typeof jobsTable.$inferSelect): string {
  const salary = job.salaryText
    ? job.salaryText
    : job.salaryMin && job.salaryMax
      ? `Rs. ${job.salaryMin.toLocaleString("en-IN")} - ${job.salaryMax.toLocaleString("en-IN")}`
      : "As per norms";

  return `
    <div style="border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin-bottom:16px;background:#ffffff;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
        <div>
          <h3 style="margin:0 0 4px 0;font-size:16px;font-weight:700;color:#1a202c;">${job.title}</h3>
          <p style="margin:0;font-size:14px;color:#4a5568;">${job.organization}</p>
        </div>
        <span style="background:#ebf4ff;color:#1d4ed8;font-size:12px;font-weight:600;padding:4px 10px;border-radius:20px;white-space:nowrap;">${job.category}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;">
        <div><span style="font-size:12px;color:#718096;">Location</span><br><span style="font-size:13px;font-weight:600;color:#2d3748;">${job.location}</span></div>
        <div><span style="font-size:12px;color:#718096;">Vacancies</span><br><span style="font-size:13px;font-weight:600;color:#2d3748;">${job.totalVacancies ?? "Not specified"}</span></div>
        <div><span style="font-size:12px;color:#718096;">Salary</span><br><span style="font-size:13px;font-weight:600;color:#2d3748;">${salary}</span></div>
        <div><span style="font-size:12px;color:#718096;">Last Date</span><br><span style="font-size:13px;font-weight:600;color:#e53e3e;">${job.lastDate}</span></div>
      </div>
      <a href="${SITE_URL}/jobs/${job.id}" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 20px;border-radius:6px;">View Details &amp; Apply</a>
    </div>
  `;
}

function emailWrapper(title: string, preheader: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f7fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f7fafc;padding:40px 0;">
  <tr>
    <td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:#1e3a8a;border-radius:12px 12px 0 0;padding:28px 32px;text-align:center;">
            <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">${SITE_NAME}</h1>
            <p style="margin:6px 0 0 0;font-size:13px;color:#93c5fd;">Your trusted source for Government &amp; PSU jobs</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:32px;border:1px solid #e2e8f0;border-top:none;">
            ${body}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f1f5f9;border-radius:0 0 12px 12px;padding:20px 32px;text-align:center;border:1px solid #e2e8f0;border-top:none;">
            <p style="margin:0 0 8px 0;font-size:12px;color:#718096;">You are receiving this because you subscribed to job alerts on ${SITE_NAME}.</p>
            <p style="margin:0;font-size:12px;color:#718096;">
              <a href="${SITE_URL}" style="color:#1d4ed8;">Visit Site</a> &nbsp;|&nbsp;
              <a href="${SITE_URL}/privacy" style="color:#1d4ed8;">Privacy Policy</a>
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export async function sendJobAlerts(newJobs: (typeof jobsTable.$inferSelect)[]): Promise<void> {
  if (newJobs.length === 0) return;

  try {
    const allSubscribers = await db
      .select()
      .from(newsletterTable)
      .where(eq(newsletterTable.active, true));

    if (allSubscribers.length === 0) {
      logger.info("No active newsletter subscribers — skipping job alerts");
      return;
    }

    let emailsSent = 0;

    for (const subscriber of allSubscribers) {
      const matchingJobs = subscriber.preferredCategory
        ? newJobs.filter(
            j =>
              j.category.toLowerCase().includes(subscriber.preferredCategory!.toLowerCase()) ||
              subscriber.preferredCategory!.toLowerCase().includes(j.category.toLowerCase())
          )
        : newJobs;

      if (matchingJobs.length === 0) continue;

      const jobsHtml = matchingJobs.map(jobCardHtml).join("");
      const categoryLine = subscriber.preferredCategory
        ? `matching your interest in <strong>${subscriber.preferredCategory}</strong>`
        : "across all categories";

      const body = `
        <h2 style="margin:0 0 6px 0;font-size:20px;font-weight:700;color:#1a202c;">New Job Alerts for You</h2>
        <p style="margin:0 0 24px 0;font-size:14px;color:#4a5568;">
          We found <strong>${matchingJobs.length} new ${matchingJobs.length === 1 ? "opening" : "openings"}</strong> ${categoryLine}. Apply before the deadline!
        </p>
        ${jobsHtml}
        <div style="margin-top:24px;padding:16px;background:#eff6ff;border-radius:8px;border-left:4px solid #1d4ed8;">
          <p style="margin:0;font-size:13px;color:#1e40af;">
            <strong>Tip:</strong> Set up your preferred job category in your profile to get more targeted alerts.
            <a href="${SITE_URL}/jobs" style="color:#1d4ed8;">Browse all jobs</a>
          </p>
        </div>
      `;

      const subject =
        matchingJobs.length === 1
          ? `New Job Alert: ${matchingJobs[0].title} at ${matchingJobs[0].organization}`
          : `${matchingJobs.length} New Government Job Alerts — ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long" })}`;

      await sendEmail({
        to: subscriber.email,
        subject,
        html: emailWrapper(subject, `${matchingJobs.length} new job openings added today`, body),
        text: matchingJobs.map(j => `${j.title} at ${j.organization} — Last date: ${j.lastDate}\n${SITE_URL}/jobs/${j.id}`).join("\n\n"),
      });

      emailsSent++;
    }

    logger.info({ emailsSent, jobCount: newJobs.length }, "Job alert emails dispatched");
  } catch (err) {
    logger.error({ err }, "Failed to send job alert emails");
  }
}

export async function sendResumeConfirmation(name: string, email: string): Promise<void> {
  const subject = "Resume Received — GovtJobs India";

  const body = `
    <h2 style="margin:0 0 6px 0;font-size:20px;font-weight:700;color:#1a202c;">Your Resume Has Been Received!</h2>
    <p style="margin:0 0 20px 0;font-size:14px;color:#4a5568;">Hi <strong>${name}</strong>,</p>
    <p style="margin:0 0 16px 0;font-size:14px;color:#4a5568;">
      Thank you for submitting your resume to <strong>${SITE_NAME}</strong>. We have received your details and our team will review them.
    </p>
    <div style="background:#f0fdf4;border-radius:8px;border-left:4px solid #16a34a;padding:16px;margin-bottom:20px;">
      <p style="margin:0;font-size:13px;color:#15803d;">
        <strong>What happens next?</strong> Relevant recruiters and government departments will be able to view your profile when they search for candidates. Make sure to keep an eye on job alerts matching your preferred category.
      </p>
    </div>
    <p style="margin:0 0 20px 0;font-size:14px;color:#4a5568;">
      In the meantime, browse the latest openings on our jobs portal — there are hundreds of active listings updated daily.
    </p>
    <a href="${SITE_URL}/jobs" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:6px;">Browse Latest Jobs</a>
    <p style="margin:24px 0 0 0;font-size:13px;color:#718096;">
      If you have any questions, feel free to <a href="${SITE_URL}/contact" style="color:#1d4ed8;">contact us</a>.
    </p>
  `;

  await sendEmail({
    to: email,
    subject,
    html: emailWrapper(subject, "We received your resume — here's what happens next", body),
    text: `Hi ${name},\n\nThank you for submitting your resume to ${SITE_NAME}. We have received your details and our team will review them.\n\nBrowse jobs: ${SITE_URL}/jobs`,
  });
}

export async function sendNewResumeAdminAlert(
  resumeName: string,
  resumeEmail: string,
  adminEmail: string
): Promise<void> {
  const subject = `New Resume Submitted — ${resumeName}`;

  const body = `
    <h2 style="margin:0 0 6px 0;font-size:20px;font-weight:700;color:#1a202c;">New Resume Submission</h2>
    <p style="margin:0 0 20px 0;font-size:14px;color:#4a5568;">A new resume has been submitted on ${SITE_NAME}.</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin-bottom:20px;">
      <p style="margin:0 0 8px 0;font-size:14px;color:#2d3748;"><strong>Name:</strong> ${resumeName}</p>
      <p style="margin:0;font-size:14px;color:#2d3748;"><strong>Email:</strong> ${resumeEmail}</p>
    </div>
    <a href="${SITE_URL}/admin/resumes" style="display:inline-block;background:#1e3a8a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:6px;">View in Admin Dashboard</a>
  `;

  await sendEmail({
    to: adminEmail,
    subject,
    html: emailWrapper(subject, `New resume from ${resumeName}`, body),
    text: `New resume submitted by ${resumeName} (${resumeEmail}). View: ${SITE_URL}/admin/resumes`,
  });
}
