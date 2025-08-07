#!/bin/bash

echo "🚀 Student Schedule App Local Setup"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to generate random string
generate_random_string() {
    openssl rand -base64 32 | tr -d "=+/" | cut -c1-32
}

echo -e "\n${YELLOW}Step 1: Checking dependencies...${NC}"

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Node.js installed: $NODE_VERSION${NC}"
else
    echo -e "${RED}✗ Node.js not found. Please install Node.js 18+${NC}"
    exit 1
fi

# Check PostgreSQL
if command_exists psql; then
    echo -e "${GREEN}✓ PostgreSQL installed${NC}"
else
    echo -e "${YELLOW}PostgreSQL not found. Installing via Homebrew...${NC}"
    brew install postgresql@15
    brew services start postgresql@15
    echo -e "${GREEN}✓ PostgreSQL installed and started${NC}"
fi

echo -e "\n${YELLOW}Step 2: Setting up environment variables...${NC}"

# Check if .env.local exists
if [ -f .env.local ]; then
    echo -e "${YELLOW}.env.local already exists. Backing up to .env.local.backup${NC}"
    cp .env.local .env.local.backup
fi

# Generate secure keys
NEXTAUTH_SECRET=$(generate_random_string)
ENCRYPTION_KEY=$(generate_random_string)

# Create .env.local with secure defaults
cat > .env.local << EOF
# Database
DATABASE_URL="postgresql://localhost:5432/student_schedule_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="$NEXTAUTH_SECRET"

# Google OAuth (You need to fill these in)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Google Calendar API (You need to fill this in)
GOOGLE_CALENDAR_API_KEY="your-google-calendar-api-key"

# Google Vision API (optional, for better OCR)
# GOOGLE_APPLICATION_CREDENTIALS="path-to-service-account-json"

# Encryption
ENCRYPTION_KEY="$ENCRYPTION_KEY"
EOF

echo -e "${GREEN}✓ Created .env.local with secure defaults${NC}"

echo -e "\n${YELLOW}Step 3: Setting up PostgreSQL database...${NC}"

# Create database
createdb student_schedule_db 2>/dev/null || echo -e "${YELLOW}Database already exists${NC}"

echo -e "${GREEN}✓ Database 'student_schedule_db' ready${NC}"

echo -e "\n${YELLOW}Step 4: Installing dependencies...${NC}"
npm install

echo -e "\n${YELLOW}Step 5: Running database migrations...${NC}"
npx prisma migrate dev --name init

echo -e "\n${YELLOW}Step 6: Generating Prisma client...${NC}"
npx prisma generate

echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo -e "\n${YELLOW}Next steps:${NC}"
echo "1. Update .env.local with your Google API credentials:"
echo "   - GOOGLE_CLIENT_ID"
echo "   - GOOGLE_CLIENT_SECRET"
echo "   - GOOGLE_CALENDAR_API_KEY"
echo ""
echo "2. To get Google credentials, visit:"
echo "   https://console.cloud.google.com"
echo ""
echo "3. Run the development server:"
echo "   ${GREEN}npm run dev${NC}"
echo ""
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo -e "${YELLOW}For detailed instructions, see README.md${NC}"