# 🚀 Quick Start Guide - Elephant Puzzle Game

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database (local or cloud)
- npm or yarn

## Installation Steps

### 1. Clone and Install

```bash
# Navigate to project directory
cd elephant-puzzle-game

# Run the automated setup script
./setup.sh

# OR manually:
npm install
cp .env.example .env
# Edit .env with your database credentials
```

### 2. Configure Environment

Edit `.env` file:

```env
# Database (required)
DATABASE_URL="postgresql://user:password@localhost:5432/elephant_puzzle"

# NextAuth (required)
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Environment
NODE_ENV="development"
```

### 3. Initialize Database

```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma db push
```

### 4. Start Development Server

```bash
npm run dev
```

Visit: **http://localhost:3000**

## First-Time User Flow

### As a Teacher:
1. Go to http://localhost:3000
2. Click "Create Account"
3. Choose role: **Teacher**
4. Sign in after registration
5. Click "Create Class" on dashboard
6. Share the class code with students
7. Click "Play Solo" to try the game

### As a Student:
1. Create account with role: **Student**
2. On dashboard, click "Join Class"
3. Enter the class code from teacher
4. Click "Play Puzzle" to start

## Testing the Game

1. **Choose Difficulty**: Easy, Medium, or Hard
2. **Add Quote** (optional): Submit your creativity quote
3. **Click "Start Puzzle"**
4. **Place Stage Pieces**: Drag the 4 creativity stage pieces to correct positions
5. **Place Quote Pieces**: After stages complete, place quote pieces
6. **Complete**: View your score and time!

## Common Issues

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Test connection
npx prisma db pull
```

### Port Already in Use
```bash
# Run on different port
PORT=3001 npm run dev
```

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

## File Structure Overview

```
elephant-puzzle-game/
├── app/              # Pages and API routes
├── components/       # React components
├── lib/             # Utilities and helpers
├── prisma/          # Database schema
└── public/          # Static files
```

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Format code
npm run format

# View database
npx prisma studio
```

## Next Steps

- **Deploy to Production**: See `DEPLOYMENT.md`
- **Customize Settings**: Edit `lib/puzzle-types.ts`
- **Add More Quotes**: Update famous quotes in `lib/puzzle-types.ts`
- **Modify Styles**: Edit `tailwind.config.js` and component files

## Getting Help

- **Documentation**: See `README.md` for full details
- **Deployment**: See `DEPLOYMENT.md` for hosting
- **Project Info**: See `PROJECT_SUMMARY.md` for overview

## Production Deployment

For Vercel (recommended):

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Import on Vercel
# - Go to vercel.com
# - Import GitHub repository
# - Add environment variables
# - Deploy!

# 3. Initialize production database
npx prisma db push
```

See `DEPLOYMENT.md` for detailed instructions.

---

## 🎉 You're Ready!

The Elephant Puzzle Game MVP is now running locally. 

**Test Account Suggestion**:
- Teacher email: `teacher@test.com`
- Student email: `student@test.com`
- Password: `password123`

**Happy Puzzling! 🧩🐘**
