# Environment variables & security

## Do not commit `.env`

- **`.env`** contains secrets: `DATABASE_URL` and `NEXTAUTH_SECRET`. It is listed in `.gitignore` and must **never** be committed.
- Use **`.env.example`** as the template. It has no real values and is safe to commit.
- For local development: copy `.env.example` to `.env` and fill in real values only on your machine.

## If `.env` was ever committed

1. **Rotate credentials immediately:**
   - Generate a new **NEXTAUTH_SECRET**: `openssl rand -base64 32`
   - Change your database password (Supabase: Project Settings → Database → Reset password), then update `DATABASE_URL` in `.env` and in your host (e.g. Vercel).
2. Remove `.env` from git history if the repo was pushed (e.g. `git filter-branch` or BFG Repo-Cleaner), or create a new repo and re-add only safe files.
3. Ensure `.gitignore` includes `.env` and `.env*.local` so it doesn’t happen again.

## Where to set variables

| Environment | Where to set |
|-------------|----------------|
| **Local**   | `.env` (create from `.env.example`) |
| **Vercel**  | Project → Settings → Environment Variables |
| **Other**   | Your host’s env / secrets (e.g. Railway, Render) |

Never put production secrets in the repo. Each environment (local, staging, production) should have its own values.
