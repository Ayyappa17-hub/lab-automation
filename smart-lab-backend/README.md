# Smart Lab Automation - Backend

Backend server for Smart Lab Automation System with automated scheduling.

## Features

- 🔐 User authentication
- 🎛️ Device control API
- 📅 Schedule management with OCR
- ⏰ Automated cron-based scheduling
- 📊 Activity logging
- 🔥 Firebase integration

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with Firebase credentials

3. Run development server:
```bash
npm run dev
```

4. Production:
```bash
npm start
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- GET `/api/auth/profile` - Get user profile

### Devices
- POST `/api/devices/control` - Control single device
- POST `/api/devices/control-all` - Control all devices
- GET `/api/devices/status/:labId` - Get device status

### Schedules
- POST `/api/schedules/upload` - Upload schedule image
- GET `/api/schedules/:labId` - Get all schedules
- PUT `/api/schedules/:scheduleId` - Update schedule
- DELETE `/api/schedules/:scheduleId` - Delete schedule

## Environment Variables
```env
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-email@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
CORS_ORIGIN=http://localhost:5173
```