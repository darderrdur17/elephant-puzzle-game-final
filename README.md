# 🐘 Elephant Puzzle Game - MVP Documentation

A responsive, educational jigsaw puzzle web application exploring the four stages of creativity through interactive gameplay.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Game Mechanics](#game-mechanics)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)

## ✨ Features

### Core Gameplay
- **True Jigsaw Puzzle**: Irregularly shaped, draggable pieces with snap-to-grid functionality
- **Stage-Based Progression**: Complete 4 creativity stage pieces before unlocking quote pieces
- **Three Difficulty Levels**: Easy (16 pieces), Medium (25 pieces), Hard (49 pieces)
- **User-Generated Content**: Students submit their own quotes that become puzzle pieces
- **Real-Time Feedback**: Audio cues, visual effects, and progress tracking

### Educational Component
Four Creativity Stages:
1. **🔍 Preparation** - Gathering knowledge and resources
2. **💭 Incubation** - Subconscious processing and reflection
3. **💡 Illumination** - The "Aha!" moment of insight
4. **✅ Verification** - Testing and refining the idea

### Multi-User Support
- **Class-Based System**: Teachers create classes, students join with codes
- **20-30 Concurrent Users**: Designed for classroom environments
- **Progress Tracking**: Save/resume functionality per user
- **Leaderboard**: Track scores and completion times
- **Teacher Dashboard**: View class performance and statistics

### Mobile-First Design
- Fully responsive layouts (320px to 1920px+)
- Touch-optimized controls (44px+ tap targets)
- Portrait and landscape support
- No layout misalignments across devices

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS
- **TypeScript**: Full type safety
- **State Management**: React Hooks
- **Animations**: CSS transitions + requestAnimationFrame

### Backend
- **Runtime**: Node.js
- **API**: Next.js API Routes (serverless)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (credentials provider)
- **Password Hashing**: bcryptjs

### Deployment
- **Platform**: Vercel (recommended)
- **Database**: Vercel Postgres / Supabase / Railway
- **CI/CD**: Automatic via Vercel GitHub integration

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd elephant-puzzle-game
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Copy the example env file and edit it:
```bash
cp .env.example .env
```
Then edit `.env` and set at least:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/elephant_puzzle"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```
(Without a valid `DATABASE_URL`, the app and `npm run db:seed` will not work.)

4. **Initialize database**
```bash
npx prisma generate
npx prisma db push
```

5. **Seed dummy game master account (optional)**
```bash
npm run db:seed
```
Creates a test game master you can sign in with: **gamemaster@test.com** / **GameMaster123**

6. **Run development server**
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### First-Time Setup

1. **Game masters**: Create an account via “Create game master account” (sign-up is for game masters only for now; student sign-up may be added later), or use the test account after running `npm run db:seed` (**gamemaster@test.com** / **GameMaster123**).
2. **Teachers**: Create a class and share the join link/code.
3. **Students**: Join via the link or code (no student sign-up yet).
4. Start playing!

## 📁 Project Structure

```
elephant-puzzle-game/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts    # NextAuth config
│   │   │   └── register/route.ts         # User registration
│   │   ├── classes/
│   │   │   ├── route.ts                  # Class CRUD
│   │   │   └── join/route.ts             # Join class
│   │   ├── quotes/route.ts               # Quote management
│   │   └── game/route.ts                 # Game state
│   ├── auth/
│   │   ├── signin/page.tsx               # Sign in page
│   │   └── signup/page.tsx               # Sign up page
│   ├── dashboard/page.tsx                # User dashboard
│   ├── play/page.tsx                     # Game page
│   ├── class/
│   │   ├── create/page.tsx               # Create class
│   │   └── [id]/page.tsx                 # Class detail
│   ├── globals.css                       # Global styles
│   ├── layout.tsx                        # Root layout
│   ├── page.tsx                          # Landing page
│   └── providers.tsx                     # Context providers
├── components/
│   ├── PuzzleGame.tsx                    # Main game component
│   ├── PuzzlePiece.tsx                   # Individual piece
│   ├── PuzzleBoard.tsx                   # Board background
│   └── GameHUD.tsx                       # Timer/score display
├── lib/
│   ├── prisma.ts                         # Prisma client
│   ├── puzzle-types.ts                   # Type definitions
│   └── puzzle-generator.ts               # Piece generation
├── prisma/
│   └── schema.prisma                     # Database schema
├── public/
│   └── elephant.svg                      # Elephant image
├── types/
│   └── next-auth.d.ts                    # Auth type extensions
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🎮 Game Mechanics

### Puzzle Initialization

1. **Stage Phase**:
   - 4 pieces (one per creativity stage) appear
   - Pieces start in random positions
   - Player drags pieces to correct grid positions
   - Pieces snap when within 40px of correct position
   - Audio feedback on correct placement

2. **Quote Phase** (unlocked after stage completion):
   - Quote pieces appear (9-25 depending on difficulty)
   - Mix of famous quotes + user-submitted quotes
   - Same drag-and-snap mechanics
   - Completion triggers victory screen

### Scoring System
- Stage piece placed correctly: +10 points
- All stages complete: +100 bonus
- All quotes complete: +200 bonus
- Time tracking (no time penalty)

### Difficulty Settings

| Level  | Stage Grid | Quote Grid | Total Pieces | Piece Size |
|--------|-----------|-----------|--------------|------------|
| Easy   | 2x2       | 3x3       | 13           | 120px      |
| Medium | 2x2       | 4x4       | 20           | 100px      |
| Hard   | 2x2       | 5x5       | 29           | 80px       |

## 🌐 Deployment

### Vercel Deployment (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Import to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Configure environment variables
- Deploy

3. **Set Environment Variables**
```
DATABASE_URL=<your-postgres-url>
NEXTAUTH_SECRET=<generate-random-secret>
NEXTAUTH_URL=<your-vercel-url>
```

4. **Database Setup**
```bash
# Run from local terminal
npx prisma db push
```

### Alternative: Docker Deployment

```dockerfile
# Dockerfile included in project
docker build -t elephant-puzzle .
docker run -p 3000:3000 elephant-puzzle
```

## 🔌 API Documentation

### Authentication

**POST** `/api/auth/register`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "STUDENT" | "TEACHER"
}
```

**POST** `/api/auth/signin`
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Classes

**GET** `/api/classes`
- Returns user's classes (created or joined)

**POST** `/api/classes`
```json
{
  "name": "Creative Thinking 101"
}
```

**POST** `/api/classes/join`
```json
{
  "code": "ABC123"
}
```

### Game State

**GET** `/api/game/state?sessionId=xxx`
- Returns saved game state

**POST** `/api/game/state`
```json
{
  "sessionId": "xxx",
  "placedPieces": ["stage-PREPARATION", ...],
  "timeElapsed": 120,
  "score": 150
}
```

### Quotes

**GET** `/api/quotes?sessionId=xxx`
- Returns quotes for session (famous + user-submitted)

**POST** `/api/quotes`
```json
{
  "text": "Creativity takes courage",
  "author": "Henri Matisse",
  "stage": "PREPARATION",
  "sessionId": "xxx"
}
```

## 🧪 Testing

### Unit Tests (Vitest)
```bash
npm test          # run once
npm run test:watch  # watch mode
```
Tests cover `lib/scoring.ts`, `lib/puzzle-types.ts`, and the health API route. Add more in `**/*.test.ts`.

### E2E Tests
Not set up yet. You can add Playwright or Cypress later and a `test:e2e` script.

### Performance Testing
- Use Lighthouse for mobile performance
- Target: 60fps during piece dragging
- Test with 30 concurrent users

## 🎨 Customization

### Changing Difficulty Levels

Edit `lib/puzzle-types.ts`:
```typescript
export const DIFFICULTY_CONFIG = {
  EASY: {
    quoteGridSize: 3,  // Change grid size
    pieceSize: 120,    // Change piece size
  },
  // ...
}
```

### Adding More Quotes

Edit `lib/puzzle-types.ts`:
```typescript
export const FAMOUS_QUOTES = {
  [CreativityStage.PREPARATION]: [
    {
      text: "Your quote here",
      author: "Author Name",
      // ...
    }
  ]
}
```

### Styling

All styles use Tailwind CSS:
- Edit `tailwind.config.js` for theme
- Modify `app/globals.css` for global styles
- Component-specific styles in respective files

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Android)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is for educational purposes.

## 🆘 Support

For issues or questions:
- Create an issue on GitHub
- Check existing documentation
- Contact: support@elephantpuzzle.com

## 🙏 Acknowledgments

- Inspired by the four-stage creativity model
- Built with modern web technologies
- Designed for classroom education

---

**Happy Puzzling! 🧩🐘**
