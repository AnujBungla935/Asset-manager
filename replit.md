# Govt & PSU Jobs Portal

A full-stack job portal that collects and displays the latest Government and PSU job vacancies in India, with admin dashboard, resume collection, and automated daily job scraping.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/jobs-portal run dev` — run the frontend (root `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: Custom JWT (bcryptjs + jsonwebtoken)
- Scheduler: node-cron (daily 4 AM IST job scraper)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle ORM table schemas (jobs, categories, resumes, users, saved-jobs, newsletter)
- `artifacts/api-server/src/routes/` — Express route handlers (jobs, categories, resumes, auth, users, newsletter, admin)
- `artifacts/api-server/src/lib/auth.ts` — JWT auth helpers and middleware
- `artifacts/api-server/src/lib/scraper.ts` — Job scraper (seeds sample jobs; extend with real sources)
- `artifacts/api-server/src/lib/scheduler.ts` — node-cron setup (4 AM IST daily)
- `artifacts/jobs-portal/src/` — React frontend pages and components

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React Query hooks. Never hand-write what codegen produces.
- JWT auth stored in localStorage under key "token"; the custom-fetch lib sends it as Bearer header automatically.
- Job scraper is designed to be extended — replace the SAMPLE_JOBS array in `scraper.ts` with real HTTP fetches from official govt portals respecting robots.txt.
- Admin is role-based: `role: "admin"` in the users table gates `/api/admin/*` and write endpoints.
- Cron runs at 4 AM IST (Asia/Kolkata timezone) via node-cron.

## Product

- Landing page with hero, category grid (8 categories), featured jobs feed, newsletter, FAQ, testimonials, footer
- Job listings with search, category/location/qualification filters, sorting, pagination
- Job detail pages with full info, apply link, social share buttons (Facebook, Twitter, LinkedIn, WhatsApp, Telegram)
- Save jobs (requires login), user dashboard with saved jobs
- Resume submission form (name/email/phone/qualification/skills/category/location/file upload)
- User registration & login with JWT tokens
- Admin dashboard: analytics, jobs CRUD + approval, resume management, category management, manual scrape trigger
- Static pages: Privacy Policy, Terms & Conditions, Disclaimer, About Us, Contact Us

## User preferences

_Populate as you build._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml`
- Run `pnpm --filter @workspace/db run push` after editing schema files in `lib/db/src/schema/`
- The admin user is: `admin@govtjobs.in` / `admin123` (change this in production!)
- The scraper in `scraper.ts` uses sample seed data — wire up real official govt recruitment feeds to make it production-ready
- Rebuild the API server after backend changes: `pnpm --filter @workspace/api-server run build`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
