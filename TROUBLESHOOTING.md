# Troubleshooting

## `{"error":"requested path is invalid"}`

This usually means a **redirect or request URL** is being rejected.

### What to check

1. **NEXTAUTH_URL** (in `.env`)
   - Must match how you open the app: `http://localhost:3000` (no trailing slash).
   - In production: `https://your-domain.com` (no trailing slash).
   - Wrong or missing NEXTAUTH_URL can make NextAuth build bad redirect URLs.

2. **Where you see the error**
   - **After sign-in:** The app now validates redirect URLs in `lib/auth.ts` (redirect callback). If it still happens, try going straight to `/dashboard` or `/auth/signin` and sign in again.
   - **When opening a link:** Avoid links whose path is malformed (e.g. path that starts with `?` or is empty). Open the app at `http://localhost:3000` or `https://your-domain.com` and navigate from there.

3. **Hosting (e.g. Vercel)**
   - Some platforms return this when the request path is invalid. Ensure you’re not hitting a URL like `https://your-app.com?callbackUrl=...` with no path; use a proper path (e.g. `/auth/signin?callbackUrl=...`).

### If it persists

- Clear cookies for the site and try again.
- Confirm `.env` has `NEXTAUTH_URL` and `NEXTAUTH_SECRET` set correctly and restart the dev server.
