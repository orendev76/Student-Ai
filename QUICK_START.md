# Quick Start Guide

## 🚀 Your app is running!

The Student Schedule Calendar app is now running locally at: **http://localhost:3000**

## ✅ What's Working

1. **Home Page** - Beautiful landing page with feature overview
2. **User Registration** - Create an account with email/password
3. **Schedule Upload** - Upload photos of schedules (OCR with Tesseract.js)
4. **Schedule Review** - Edit and confirm extracted class information
5. **SQLite Database** - All data is stored locally in `prisma/dev.db`

## ⚠️ Limited Features (No Google API Keys)

Without Google API credentials, these features are limited:
- Google OAuth login (shows button but won't work)
- Google Calendar sync (needs API keys)
- Google Vision OCR (falls back to Tesseract.js)

## 🔧 To Enable Full Features

1. **Get Google Credentials**:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project
   - Enable APIs: Google Calendar API, Google+ API
   - Create OAuth 2.0 credentials
   - Add redirect URI: `http://localhost:3000/api/auth/callback/google`

2. **Update .env.local**:
   ```env
   GOOGLE_CLIENT_ID="your-actual-client-id"
   GOOGLE_CLIENT_SECRET="your-actual-client-secret"
   GOOGLE_CALENDAR_API_KEY="your-api-key"
   ```

3. **Restart the server**:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

## 📱 Try the App

1. Open http://localhost:3000
2. Click "Get Started" or go to http://localhost:3000/auth/signup
3. Create an account with email/password
4. Upload a photo of a class schedule
5. Review and edit the extracted information

## 🗄️ Database

- SQLite database at: `prisma/dev.db`
- View data: `npx prisma studio`
- Reset database: `npx prisma migrate reset`

## 🛑 Stop the Server

Press `Ctrl+C` in the terminal to stop the server.

## 🔄 Start Again Later

```bash
cd "/Applications/Student Ai/student-schedule-app/student-schedule-app"
npm run dev
```