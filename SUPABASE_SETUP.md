# Supabase database setup

This app uses **Supabase only as a PostgreSQL database** (via Prisma). Auth is NextAuth, not Supabase Auth.

## 1. Get the correct connection string

**Important:** "Tenant or user not found" almost always means the **pooler host/region** in the URI does not match your project. You must copy the URI from your project’s dashboard.

1. Open [Supabase Dashboard](https://supabase.com/dashboard) and select your project.
2. Go to **Project Settings** (gear icon) → **Database**.
3. Scroll to **Connection string**.
4. Open the **"URI"** tab.
5. Choose **"Transaction mode"** (port **6543**) — recommended for serverless. If that fails, try **"Session mode"** (also 6543).
6. **Copy the full URI** (do not type it by hand). It looks like:
   ```text
   postgresql://postgres.PROJECT_REF:[YOUR-PASSWORD]@aws-0-REGION.pooler.supabase.com:6543/postgres
   ```
   The **region** (e.g. `ap-south-1`, `us-east-1`) must match your project. Check **Project Settings → General** for the project’s region if unsure.
7. Replace **`[YOUR-PASSWORD]`** in the copied string with your **Database password** (Project Settings → Database → Database password).  
   If the password contains `#`, `?`, `@`, `[`, `]`, or `%`, [URL-encode](https://developer.mozilla.org/en-US/docs/Glossary/Percent-encoding) them (e.g. `[` → `%5B`, `]` → `%5D`).
8. Put the result in your **`.env`** as a single line:
   ```env
   DATABASE_URL="postgresql://postgres.xxx:YourPassword@aws-0-xx-xxxx-x.pooler.supabase.com:6543/postgres?pgbouncer=true"
   ```
   Adding `?pgbouncer=true` at the end is recommended for Prisma with the pooler.

## 2. Verify connection

From the project root:

```bash
npm run db:check
```

You should see: `✓ Database connection OK` and a list of public tables. If you see **"Tenant or user not found"**, use the exact URI from the dashboard (same region and mode) and try again.

## 3. Apply schema and seed (first time)

```bash
npx prisma db push
npm run db:seed
```

## 4. Direct connection (port 5432)

If you want to use the **Direct** connection (e.g. `db.xxxxx.supabase.co:5432`), copy that URI from the same **Connection string** section. Many networks block direct connections; if you get "Can't reach database server", use the **Transaction** or **Session** pooler URI (port 6543) instead.
