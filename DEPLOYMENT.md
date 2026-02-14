# 🚀 Deployment Guide - Elephant Puzzle Game

## Quick Deploy to Vercel (5 minutes)

### Step 1: Prepare Repository

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Elephant Puzzle Game MVP"

# Create GitHub repository and push
git remote add origin https://github.com/yourusername/elephant-puzzle-game.git
git branch -M main
git push -u origin main
```

### Step 2: Set Up Database

**Option A: Vercel Postgres** (Recommended)
1. Go to vercel.com and sign in
2. Create new project → Import your GitHub repo
3. In project settings, go to "Storage"
4. Click "Create Database" → Choose "Postgres"
5. Copy the `DATABASE_URL` connection string

**Option B: Supabase**
1. Go to supabase.com
2. Create new project
3. Get connection string from Settings → Database
4. Use format: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

**Option C: Railway**
1. Go to railway.app
2. Create new PostgreSQL database
3. Copy connection string

### Step 3: Configure Vercel

1. **Import Project**
   - Go to vercel.com/new
   - Import your GitHub repository
   - Framework: Next.js (auto-detected)

2. **Environment Variables**
   
   Click "Environment Variables" and add:
   
   ```
   DATABASE_URL=your-postgres-connection-string
   NEXTAUTH_SECRET=your-random-secret-here
   NEXTAUTH_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```

   To generate `NEXTAUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

3. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes for build

### Step 4: Initialize Database

After deployment, run from your local terminal:

```bash
# Install dependencies locally
npm install

# Update your local .env with production DATABASE_URL
# Then run:
npx prisma generate
npx prisma db push
```

This creates all tables in your production database.

### Step 5: Verify Deployment

1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Create an account
3. Test the puzzle game

---

## Alternative: Docker Deployment

### Create Dockerfile

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### Build and Run

```bash
docker build -t elephant-puzzle .
docker run -p 3000:3000 \
  -e DATABASE_URL="your-db-url" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e NEXTAUTH_URL="http://localhost:3000" \
  elephant-puzzle
```

---

## Manual Deployment (VPS/EC2)

### Prerequisites
- Ubuntu 22.04 LTS
- Node.js 18+
- PostgreSQL
- Nginx
- PM2

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y
```

### Step 2: Database Setup

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE elephant_puzzle;
CREATE USER puzzleuser WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE elephant_puzzle TO puzzleuser;
\q
```

### Step 3: Application Setup

```bash
# Clone repository
git clone https://github.com/yourusername/elephant-puzzle-game.git
cd elephant-puzzle-game

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
DATABASE_URL="postgresql://puzzleuser:your_password@localhost:5432/elephant_puzzle"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="http://your-domain.com"
NODE_ENV="production"
EOF

# Initialize database
npx prisma generate
npx prisma db push

# Build application
npm run build

# Start with PM2
pm2 start npm --name "elephant-puzzle" -- start
pm2 save
pm2 startup
```

### Step 4: Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/elephant-puzzle
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/elephant-puzzle /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 5: SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

---

## Post-Deployment Checklist

- [ ] Test user registration
- [ ] Test login functionality
- [ ] Create a test class (teacher account)
- [ ] Join class (student account)
- [ ] Play puzzle game on desktop
- [ ] Play puzzle game on mobile
- [ ] Verify quote submission
- [ ] Check leaderboard
- [ ] Test progress saving
- [ ] Monitor error logs
- [ ] Set up monitoring (Sentry, LogRocket)
- [ ] Configure analytics (GA4)

---

## Monitoring & Maintenance

### Vercel Dashboard
- Monitor builds and deployments
- Check function logs
- View analytics

### Database Backups
```bash
# Automated backups (cron job)
0 2 * * * pg_dump elephant_puzzle > /backups/db_$(date +\%Y\%m\%d).sql
```

### PM2 Monitoring (if using VPS)
```bash
pm2 monit
pm2 logs elephant-puzzle
```

### Health Checks
Create `/api/health/route.ts`:
```typescript
export async function GET() {
  return Response.json({ status: 'ok' })
}
```

---

## Troubleshooting

### Build Fails
- Check environment variables
- Verify DATABASE_URL format
- Run `npm run build` locally first

### Database Connection Errors
- Verify DATABASE_URL
- Check firewall rules
- Test connection: `npx prisma db pull`

### NextAuth Errors
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches deployment URL
- Clear cookies and try again

### Performance Issues
- Enable Vercel Edge Network
- Optimize images
- Check database indexes
- Monitor function execution times

---

## Scaling Considerations

### For 100+ concurrent users:
- Upgrade to Vercel Pro
- Use database connection pooling (PgBouncer)
- Implement Redis for sessions
- Add CDN for static assets

### For 1000+ concurrent users:
- Multi-region deployment
- Load balancing
- Dedicated database server
- Implement caching strategy

---

## Security Best Practices

- [ ] Keep dependencies updated: `npm audit`
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS only
- [ ] Set up rate limiting
- [ ] Implement CSRF protection
- [ ] Regular security audits
- [ ] Monitor for suspicious activity

---

## Support

For deployment issues:
- Check Vercel logs
- Review GitHub Actions (if configured)
- Contact: deploy@elephantpuzzle.com

**Deployment Status:** ✅ Production Ready
