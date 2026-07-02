---
name: Auth token getter
description: setAuthTokenGetter must be called at app startup in main.tsx for JWT localStorage auth to work.
---

The custom-fetch library only attaches `Authorization: Bearer <token>` headers when `setAuthTokenGetter` has been configured. Without it, all authenticated API calls (save jobs, admin dashboard, user dashboard, /users/me) silently return 401 even if the user is logged in.

**Rule:** Always call `setAuthTokenGetter(() => localStorage.getItem("token"))` in `main.tsx` before `createRoot(...).render(...)`.

**Why:** The comment in custom-fetch.ts says "should never be used in web applications where session token cookies are automatically associated". This project uses localStorage JWT, NOT cookies, so the getter IS required.

**How to apply:** If authenticated features (save job, admin pages, user dashboard) seem broken from the frontend despite login working, check that main.tsx calls setAuthTokenGetter.
