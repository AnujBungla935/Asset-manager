---
name: Admin credentials and password reset
description: Admin login is admin@govtjobs.in / admin123; if login fails the DB hash may be stale.
---

Default admin: email=admin@govtjobs.in, password=admin123, role=admin (id=1).

If login returns "Invalid credentials", the bcrypt hash in the DB is stale (e.g. after a DB reset or schema re-push that didn't re-seed).

Fix: generate a new hash with bcryptjs cost=10, then:
  UPDATE users SET password_hash = '<hash>' WHERE email = 'admin@govtjobs.in'

Use executeSql in code_execution to run the UPDATE against the live DB.

**Why:** The scraper seeds sample jobs but does NOT re-create the admin user if the users table is empty — the admin must be seeded separately.
