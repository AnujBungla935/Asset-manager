# Govt & PSU Jobs Portal

A production-ready full-stack Indian government & PSU job board with job listings, admin dashboard, resume collection, daily scraping, user auth, email notifications, and SEO.

---

## Quick Start (Development)

### Prerequisites
- Node.js 24+
- pnpm 9+
- PostgreSQL database

### 1. Clone & install

```bash
pnpm install
```

### 2. Configure environment variables

Create or set the following environment variables (use Replit Secrets in Replit):

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | JWT signing secret (min 32 chars, keep private) |
| `SMTP_HOST` | Optional | SMTP server hostname (e.g. smtp.sendgrid.net) |
| `SMTP_PORT` | Optional | SMTP port (465 for SSL, 587 for STARTTLS) |
| `SMTP_USER` | Optional | SMTP username |
| `SMTP_PASS` | Optional | SMTP password |
| `SMTP_FROM` | Optional | From address (e.g. "GovtJobs India \<noreply@govtjobs.in\>") |
| `ADMIN_EMAIL` | Optional | Admin notification email |
| `SITE_URL` | Optional | Public site URL for sitemap/emails (default: https://govtjobs.in) |

> **Note:** Email features work in no-op mode when SMTP variables are absent — forms and API still function, emails are simply not sent.

### 3. Push database schema

```bash
pnpm --filter @workspace/db run push
```

### 4. Start development servers

```bash
# API server (port 5000)
pnpm --filter @workspace/api-server run dev

# Frontend (port from $PORT env var)
pnpm --filter @workspace/jobs-portal run dev
```

---

## Production Deployment

### On Replit

1. Set all required environment variables in **Replit Secrets**.
2. Click **Deploy** in the Replit UI (or use the Deploy button).
3. After the first deploy, Replit automatically runs the build and starts both services.

### Manual / VPS deployment

```bash
# 1. Install dependencies
pnpm install --frozen-lockfile

# 2. Push DB schema (first time only)
pnpm --filter @workspace/db run push

# 3. Build API server
pnpm --filter @workspace/api-server run build

# 4. Build frontend
pnpm --filter @workspace/jobs-portal run build

# 5. Start API server
NODE_ENV=production node artifacts/api-server/dist/index.js

# 6. Serve frontend (dist/index.html) via Nginx/Caddy/etc.
```

### Nginx example config

```nginx
server {
    listen 80;
    server_name govtjobs.in www.govtjobs.in;

    location /api {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /path/to/artifacts/jobs-portal/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Default Admin Credentials

> **Change these before going live!**

- **Email:** `admin@govtjobs.in`
- **Password:** `admin123`

To change the admin password, log in to the admin dashboard → **Users** → edit the admin user.

---

## Architecture

```
pnpm monorepo
├── artifacts/
│   ├── api-server/          Express 5 REST API (port $PORT, default 5000)
│   └── jobs-portal/         React + Vite frontend (port $PORT)
├── lib/
│   ├── db/                  Drizzle ORM schema + migrations (PostgreSQL)
│   └── api-client-react/    Orval-generated React Query hooks + custom fetch
└── lib/api-spec/
    └── openapi.yaml         Single source of truth for all API contracts
```

### Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, wouter |
| API | Express 5, Pino logger, Helmet, express-rate-limit |
| Database | PostgreSQL + Drizzle ORM |
| Auth | Custom JWT (bcryptjs + jsonwebtoken), localStorage |
| Codegen | Orval (OpenAPI → React Query hooks + Zod schemas) |
| Scheduler | node-cron (daily 4 AM IST job scraping) |
| SEO | react-helmet-async, Open Graph, Schema.org JobPosting |

---

## Development Commands

```bash
# Typecheck everything
pnpm run typecheck

# Build all packages
pnpm run build

# Regenerate API hooks after editing openapi.yaml
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes
pnpm --filter @workspace/db run push

# Build API server
pnpm --filter @workspace/api-server run build
```

---

## Feature Checklist

### Core Features
- [x] Home page — hero, 8-category grid, featured jobs, newsletter signup, FAQ, testimonials, footer
- [x] Job listings with search, category/location/qualification filters, sorting, pagination
- [x] Job detail page — full info, apply link, social share (FB/Twitter/LinkedIn/WhatsApp/Telegram)
- [x] User registration & login with JWT tokens
- [x] Forgot password / reset password (1-hour token link)
- [x] User dashboard — saved jobs, job alert preferences
- [x] Save / unsave jobs (requires login)
- [x] Resume submission form (name, email, phone, qualification, skills, category, location)
- [x] Newsletter subscribe/unsubscribe

### Admin Dashboard
- [x] Analytics — total jobs, active jobs, pending approvals, users, subscribers, jobs by category
- [x] Manage Jobs — list all jobs (including unapproved), approve/reject, add new job modal, delete
- [x] Resume management — list all submissions, delete, CSV export (with UTF-8 BOM for Excel)
- [x] Category management — list, delete
- [x] User management — list, search, promote to admin / demote, delete
- [x] Manual scraper trigger

### Automation
- [x] Daily job scraper — runs at 4 AM IST via node-cron (extend with real govt feeds)
- [x] Email notifications — resume confirmation, admin alert, job alerts to subscribers

### SEO & Performance
- [x] react-helmet-async meta tags on all pages
- [x] Open Graph (og:title, og:description, og:image) on all pages
- [x] Schema.org JobPosting JSON-LD on job detail pages
- [x] sitemap.xml — all static pages + all approved active jobs
- [x] robots.txt — allows all except /admin routes
- [x] QueryClient with optimized staleTime + smart retry (no retry on 4xx)
- [x] Mobile-responsive hamburger menu

### Security
- [x] Helmet.js HTTP security headers
- [x] Global rate limiting: 500 requests per 15 minutes per IP
- [x] Auth rate limiting: 20 requests per 15 minutes per IP (login/register)
- [x] Password hashing with bcryptjs (cost factor 10)
- [x] JWT-signed password reset tokens (1-hour expiry)
- [x] Admin role gating on all /api/admin/* routes
- [x] CORS configured for production domains

### Static Pages
- [x] About Us, Contact Us
- [x] Privacy Policy, Terms & Conditions, Disclaimer, Cookie Policy

---

## External Configuration Required

| Feature | Variables Needed | Notes |
|---|---|---|
| Email notifications | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Works in no-op mode without these |
| Admin email alerts | `ADMIN_EMAIL` | Falls back to no-op |
| Sitemap URLs | `SITE_URL` | Defaults to https://govtjobs.in |
| Real job feeds | Code change in `scraper.ts` | Replace SAMPLE_JOBS with HTTP fetches from official govt portals |

---

## Extending the Job Scraper

The scraper at `artifacts/api-server/src/lib/scraper.ts` seeds sample data by default.

To wire up real sources, replace the `SAMPLE_JOBS` array with HTTP fetches from official government recruitment feeds (UPSC, SSC, Railway Recruitment Boards, etc.) — respecting each site's `robots.txt` and rate limits.

The scraper runs every day at **4:00 AM IST** and can also be triggered manually from the Admin → Scraper page.
