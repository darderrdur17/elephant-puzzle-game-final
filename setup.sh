#!/bin/bash

# Elephant Puzzle Game - Quick Setup Script
# This script automates the initial setup process

set -e

echo "🐘 Elephant Puzzle Game - Setup Script"
echo "========================================"
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check for npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm found: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    
    echo ""
    echo "⚠️  IMPORTANT: Edit the .env file with your database credentials:"
    echo "   - DATABASE_URL: Your PostgreSQL connection string"
    echo "   - NEXTAUTH_SECRET: Run 'openssl rand -base64 32' to generate"
    echo ""
    
    read -p "Press Enter when you've updated .env..."
fi

echo "✅ Environment file ready"
echo ""

# Generate Prisma Client
echo "🔧 Generating Prisma client..."
npx prisma generate
echo "✅ Prisma client generated"
echo ""

# Ask if user wants to push database schema
read -p "📊 Do you want to push the database schema now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Pushing database schema..."
    npx prisma db push
    echo "✅ Database schema created"
else
    echo "⏭️  Skipping database push. Run 'npx prisma db push' manually later."
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "Then visit: http://localhost:3000"
echo ""
echo "For production deployment, see DEPLOYMENT.md"
echo ""
echo "Happy coding! 🧩🐘"
