# Student Schedule Calendar Integration App

A web application that helps students digitize their printed school schedules and automatically sync class periods to their Google Calendar.

## Features

- **OCR Schedule Upload**: Upload a photo or PDF of your printed schedule
- **Automatic Text Extraction**: Uses OCR (Tesseract.js or Google Vision API) to extract class information
- **Bell Schedule Management**: Stores and manages school bell schedules
- **Class-to-Time Mapping**: Automatically maps periods to correct start/end times
- **Google Calendar Integration**: Syncs classes to Google Calendar with OAuth
- **User Authentication**: Secure login with email/password or Google OAuth
- **Data Encryption**: Sensitive data is encrypted at rest
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **OCR**: Tesseract.js / Google Cloud Vision API
- **Calendar**: Google Calendar API
- **File Upload**: React Dropzone
- **Security**: bcrypt, AES-256-GCM encryption

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Google Cloud Console account (for OAuth and APIs)

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd student-schedule-app
npm install
```

### 2. Environment Variables

Create a `.env.local` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/student_schedule_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-secure-random-string"

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Google Calendar API
GOOGLE_CALENDAR_API_KEY="your-google-calendar-api-key"

# Google Vision API (optional, for better OCR)
GOOGLE_APPLICATION_CREDENTIALS="path-to-service-account-json"

# Encryption
ENCRYPTION_KEY="generate-a-32-character-key"
```

### 3. Google Cloud Setup

1. Create a new project in [Google Cloud Console](https://console.cloud.google.com)
2. Enable the following APIs:
   - Google Calendar API
   - Google Cloud Vision API (optional)
3. Create OAuth 2.0 credentials:
   - Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Create a service account for Vision API (optional)

### 4. Database Setup

```bash
# Create database
createdb student_schedule_db

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 5. Run the Application

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

Visit `http://localhost:3000` to see the application.

## Usage

1. **Sign Up/Login**: Create an account or sign in with Google
2. **Upload Schedule**: Take a photo or upload PDF of your class schedule
3. **Review & Edit**: Verify and correct the extracted class information
4. **Bell Schedule**: Enter your school's bell schedule if not already in the system
5. **Sync to Calendar**: Connect your Google account and sync classes

## Project Structure

```
student-schedule-app/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── schedule/          # Schedule management pages
│   └── layout.tsx         # Root layout
├── components/            # React components
│   └── schedule/          # Schedule-related components
├── lib/                   # Utility libraries
│   ├── bell-schedule/     # Bell schedule services
│   ├── calendar/          # Google Calendar integration
│   ├── mapping/           # Class-to-time mapping
│   ├── ocr/              # OCR services
│   ├── storage/          # Secure file storage
│   └── encryption.ts     # Encryption utilities
├── prisma/               # Database schema
└── types/                # TypeScript type definitions
```

## Security Considerations

- All passwords are hashed with bcrypt
- Sensitive data is encrypted using AES-256-GCM
- OAuth tokens are stored securely
- File uploads are validated and stored encrypted
- HTTPS is required in production
- Security headers are set via middleware

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.