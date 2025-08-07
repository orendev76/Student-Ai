#!/bin/bash

echo "🚀 Deploying Student Schedule App Locally"
echo "========================================"

# Use SQLite for easy local deployment
export DATABASE_URL="file:./dev.db"

echo "📦 Installing dependencies..."
npm install

echo "🗄️  Setting up SQLite database..."
# Copy SQLite schema
cp prisma/schema.sqlite.prisma prisma/schema.prisma

echo "🔄 Running database migrations..."
npx prisma migrate dev --name init

echo "🏗️  Building the application..."
npm run build

echo "✅ Deployment complete!"
echo ""
echo "To start the application, run:"
echo "  npm start"
echo ""
echo "The app will be available at http://localhost:3000"
echo ""
echo "⚠️  Note: Google OAuth features require API credentials."
echo "   Update .env.local with your Google credentials for full functionality."