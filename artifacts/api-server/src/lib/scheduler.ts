import cron from "node-cron";
import { logger } from "./logger";
import { runScraper } from "./scraper";

export function startScheduler() {
  // Run every day at 4:00 AM
  cron.schedule("0 4 * * *", async () => {
    logger.info("Cron: Starting scheduled job scraper");
    try {
      const result = await runScraper();
      logger.info({ jobsAdded: result.jobsAdded }, "Cron: Job scraper completed");
    } catch (err) {
      logger.error({ err }, "Cron: Job scraper failed");
    }
  }, {
    timezone: "Asia/Kolkata"
  });

  logger.info("Scheduler started: job scraper runs daily at 4:00 AM IST");
}
