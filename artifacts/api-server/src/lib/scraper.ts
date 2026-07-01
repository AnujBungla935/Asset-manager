import { db, jobsTable } from "@workspace/db";
import { logger } from "./logger";
import { sendJobAlerts } from "./notifications";

export interface ScrapeResult {
  success: boolean;
  message: string;
  jobsAdded: number;
}

const SAMPLE_JOBS = [
  {
    title: "Junior Engineer (Civil)",
    organization: "National Highways Authority of India (NHAI)",
    department: "Engineering Division",
    location: "Delhi, Mumbai, Chennai",
    qualification: "B.E./B.Tech in Civil Engineering",
    experience: "0-2 years",
    salaryMin: 35000,
    salaryMax: 60000,
    salaryText: "Level 7 Pay Matrix",
    lastDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "PSU Jobs",
    totalVacancies: 450,
    description: "NHAI invites applications for Junior Engineer posts. Selected candidates will be responsible for monitoring highway construction projects.",
    source: "nhai.gov.in",
    officialWebsite: "https://nhai.gov.in",
    featured: true,
    approved: true,
  },
  {
    title: "Probationary Officer (PO)",
    organization: "State Bank of India (SBI)",
    department: "Human Resources",
    location: "All India",
    qualification: "Any Graduate",
    experience: "Freshers eligible",
    salaryMin: 41960,
    salaryMax: 85930,
    salaryText: "Rs. 41,960 - 85,930",
    lastDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Banking Jobs",
    totalVacancies: 2000,
    description: "SBI recruits Probationary Officers for various branches across India. Candidates will undergo rigorous training before posting.",
    source: "sbi.co.in",
    officialWebsite: "https://sbi.co.in",
    featured: true,
    approved: true,
  },
  {
    title: "Combined Graduate Level (CGL) 2025",
    organization: "Staff Selection Commission (SSC)",
    department: "Various Departments",
    location: "All India",
    qualification: "Bachelor's Degree from recognized University",
    experience: "Not required",
    salaryMin: 25500,
    salaryMax: 151100,
    salaryText: "Level 4-8 Pay Matrix",
    lastDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "SSC",
    totalVacancies: 17727,
    description: "SSC CGL 2025 notification for recruitment to various Group B and Group C posts in different Ministries/Departments/Organizations.",
    source: "ssc.nic.in",
    officialWebsite: "https://ssc.nic.in",
    featured: true,
    approved: true,
  },
  {
    title: "Civil Services Examination 2025",
    organization: "Union Public Service Commission (UPSC)",
    department: "Central Services",
    location: "All India",
    qualification: "Bachelor's Degree",
    experience: "Not required",
    salaryMin: 56100,
    salaryMax: 250000,
    salaryText: "Level 10-18 Pay Matrix",
    lastDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "UPSC",
    totalVacancies: 1056,
    description: "UPSC Civil Services Examination 2025 for recruitment to IAS, IPS, IFS and other central services.",
    source: "upsc.gov.in",
    officialWebsite: "https://upsc.gov.in",
    featured: true,
    approved: true,
  },
  {
    title: "Railway Protection Force (RPF) Constable",
    organization: "Indian Railways",
    department: "Security Department",
    location: "All India",
    qualification: "10th Pass (Matriculation)",
    experience: "Not required",
    salaryMin: 21700,
    salaryMax: 69100,
    salaryText: "Level 3 Pay Matrix",
    lastDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Railway Jobs",
    totalVacancies: 9500,
    description: "Indian Railways recruits RPF Constables for protection of railway property and passenger security.",
    source: "indianrailways.gov.in",
    officialWebsite: "https://indianrailways.gov.in",
    featured: false,
    approved: true,
  },
  {
    title: "Soldier GD (General Duty)",
    organization: "Indian Army",
    department: "Army Recruitment Office",
    location: "All India",
    qualification: "10th / 12th Pass",
    experience: "Not required",
    salaryMin: 21700,
    salaryMax: 69100,
    salaryText: "Level 3 Pay Matrix + MSP",
    lastDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Defence Jobs",
    totalVacancies: 25000,
    description: "Indian Army recruitment rally for Soldier General Duty posts across all states.",
    source: "joinindianarmy.nic.in",
    officialWebsite: "https://joinindianarmy.nic.in",
    featured: false,
    approved: true,
  },
  {
    title: "Assistant (Class III)",
    organization: "Government of Maharashtra",
    department: "Maharashtra Public Service Commission",
    location: "Maharashtra",
    qualification: "Bachelor's Degree",
    experience: "Not required",
    salaryMin: 19900,
    salaryMax: 63200,
    salaryText: "S-9 Pay Scale",
    lastDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "State Government Jobs",
    totalVacancies: 1200,
    description: "MPSC recruitment for Assistant posts in various state government departments.",
    source: "mpsc.gov.in",
    officialWebsite: "https://mpsc.gov.in",
    featured: false,
    approved: true,
  },
  {
    title: "Engineer Trainee (Electrical)",
    organization: "Power Grid Corporation of India (PGCIL)",
    department: "Transmission Division",
    location: "Multiple States",
    qualification: "B.E./B.Tech in Electrical Engineering (65% marks)",
    experience: "Freshers",
    salaryMin: 40000,
    salaryMax: 140000,
    salaryText: "IDA Pay Scale Rs. 40,000-1,40,000",
    lastDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "PSU Jobs",
    totalVacancies: 300,
    description: "PGCIL recruits Engineer Trainees for its Transmission division. Selected trainees will be trained in substation operations.",
    source: "powergrid.in",
    officialWebsite: "https://powergrid.in",
    featured: false,
    approved: true,
  },
  {
    title: "Multi-Tasking Staff (MTS)",
    organization: "Staff Selection Commission (SSC)",
    department: "Various Departments",
    location: "All India",
    qualification: "10th Pass (Matriculation)",
    experience: "Not required",
    salaryMin: 18000,
    salaryMax: 56900,
    salaryText: "Level 1 Pay Matrix",
    lastDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "SSC",
    totalVacancies: 8326,
    description: "SSC MTS 2025 recruitment for Multi-Tasking (Non-Technical) Staff posts in various central government offices.",
    source: "ssc.nic.in",
    officialWebsite: "https://ssc.nic.in",
    featured: false,
    approved: true,
  },
  {
    title: "Clerk (Office Assistant)",
    organization: "Reserve Bank of India (RBI)",
    department: "Banking Operations",
    location: "Pan India",
    qualification: "Bachelor's Degree with 50% marks",
    experience: "Not required",
    salaryMin: 29480,
    salaryMax: 73645,
    salaryText: "Rs. 29,480 - 73,645",
    lastDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Banking Jobs",
    totalVacancies: 450,
    description: "RBI Office Attendant recruitment for clerical positions across various regional offices of the Reserve Bank.",
    source: "rbi.org.in",
    officialWebsite: "https://rbi.org.in",
    featured: false,
    approved: true,
  },
  {
    title: "Constable (GD) in CAPFs",
    organization: "Staff Selection Commission (SSC)",
    department: "CISF / BSF / CRPF / SSB / ITBP",
    location: "All India",
    qualification: "10th Pass (Matriculation)",
    experience: "Not required",
    salaryMin: 21700,
    salaryMax: 69100,
    salaryText: "Level 3 Pay Matrix",
    lastDate: new Date(Date.now() + 55 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Defence Jobs",
    totalVacancies: 84500,
    description: "SSC CPO recruitment for Constable posts in Central Armed Police Forces including CISF, BSF, CRPF, SSB, and ITBP.",
    source: "ssc.nic.in",
    officialWebsite: "https://ssc.nic.in",
    featured: false,
    approved: true,
  },
  {
    title: "Junior Engineer (Electrical & Mechanical)",
    organization: "Delhi Metro Rail Corporation (DMRC)",
    department: "Operations & Maintenance",
    location: "Delhi NCR",
    qualification: "Diploma in Electrical/Mechanical Engineering",
    experience: "0-3 years",
    salaryMin: 30000,
    salaryMax: 85000,
    salaryText: "IDA Pay Scale",
    lastDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "Government Jobs",
    totalVacancies: 1456,
    description: "DMRC is hiring Junior Engineers for its Electrical and Mechanical departments to support metro rail operations in Delhi.",
    source: "delhimetrorail.com",
    officialWebsite: "https://www.delhimetrorail.com",
    featured: false,
    approved: true,
  },
];

export async function runScraper(): Promise<ScrapeResult> {
  logger.info("Starting job scraper run");
  let jobsAdded = 0;
  const newlyAddedJobs: (typeof jobsTable.$inferSelect)[] = [];

  try {
    for (const jobData of SAMPLE_JOBS) {
      try {
        const postedDate = new Date();

        const inserted = await db.insert(jobsTable).values({
          title: jobData.title,
          organization: jobData.organization,
          department: jobData.department ?? null,
          location: jobData.location,
          qualification: jobData.qualification ?? null,
          experience: jobData.experience ?? null,
          salaryMin: jobData.salaryMin ?? null,
          salaryMax: jobData.salaryMax ?? null,
          salaryText: jobData.salaryText ?? null,
          lastDate: jobData.lastDate,
          applicationLink: jobData.officialWebsite ?? null,
          officialWebsite: jobData.officialWebsite ?? null,
          notificationPdf: null,
          category: jobData.category,
          totalVacancies: jobData.totalVacancies ?? null,
          description: jobData.description ?? null,
          source: jobData.source ?? null,
          featured: jobData.featured ?? false,
          approved: jobData.approved ?? true,
          status: "active",
          postedDate,
        }).onConflictDoNothing().returning();

        if (inserted.length > 0) {
          newlyAddedJobs.push(inserted[0]);
          jobsAdded++;
        }
      } catch (e) {
        logger.warn({ err: e, jobTitle: jobData.title }, "Skipped duplicate job");
      }
    }

    logger.info({ jobsAdded }, "Scraper run completed");

    // Fire job alert emails asynchronously — don't block the scrape result
    if (newlyAddedJobs.length > 0) {
      sendJobAlerts(newlyAddedJobs).catch(err =>
        logger.error({ err }, "Job alert notification dispatch failed")
      );
    }

    return {
      success: true,
      message: `Scraper completed. ${jobsAdded} new jobs added.`,
      jobsAdded,
    };
  } catch (err) {
    logger.error({ err }, "Scraper run failed");
    return {
      success: false,
      message: "Scraper encountered an error",
      jobsAdded,
    };
  }
}
