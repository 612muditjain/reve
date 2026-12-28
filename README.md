# 🌟 Yumantra Node.js Express MongoDB Backend Server

Production-ready, Clean Architecture backend for the **Yumantra** Vedic Astrology Flutter Application.

---

## 🛠️ Tech Stack & Features
- **Node.js & Express.js**: Fast RESTful API framework.
- **MongoDB & Mongoose**: Object Data Modeling (ODM) configured for **MongoDB Compass** (`mongodb://localhost:27017/yumantra`).
- **Swiss Ephemeris (`swisseph`)**: 100% Free Swiss Ephemeris astronomical calculation engine for Kundli, Dasha, 36 Gunas Gun Milan, Manglik, and Panchang.
- **JWT & BcryptJS**: Secure authentication & password encryption.

---

## 📁 Clean Architecture Directory Structure
```
backend/
├── .env                  # Environment Variables & MongoDB URI
├── package.json          # Dependencies & Scripts
├── server.js             # Main Express Application Entry Point
├── seed.js               # Database Seed Script for Testing
└── src/
    ├── config/           # MongoDB Connection Setup
    ├── controllers/      # Route Controllers & Business Logic
    ├── middleware/       # JWT Protection & Error Handlers
    ├── models/           # Mongoose Data Schemas (User, Horoscope, Report)
    ├── routes/           # API Route Definitions
    └── services/         # Swiss Ephemeris, Matchmaker, Panchang & Numerology Engines
```

---

## 🚀 How to Run the Backend (Step-by-Step)

### Step 1: Open Terminal in `backend/` Folder
```bash
cd backend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Ensure MongoDB Compass is Running locally
Ensure your local MongoDB instance is running on:
`mongodb://localhost:27017/yumantra`

### Step 4: Run the Database Seed Script (Creates Test User & Horoscopes)
```bash
npm run seed
```

### Step 5: Start the Backend Server
```bash
npm run dev
# OR
npm start
```

Server will run on: `http://localhost:5000`

### Local Login Load Test

Use a dedicated local test account and run the backend locally before starting this test. It sends 10,000 login requests with up to 100 concurrent connections to `http://localhost:5000/api/v1/auth/login`. The test deliberately accepts only localhost URLs and should not be pointed at a production or third-party service.

PowerShell:

```powershell
$env:LOGIN_TEST_EMAIL = "test@example.com"
$env:LOGIN_TEST_PASSWORD = "your-local-test-password"
npm run load-test:login
```

To use a different local port or loopback address, set `LOGIN_TEST_URL`. Credentials are read only from environment variables and are not written into the script.

---

## 📡 Key REST API Endpoints Summary

### 🔑 Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/signup` — Register new user
- `POST /api/v1/auth/google` with `{ "idToken": "..." }` — Sign in with Google; new users receive `needsProfile: true`
- `PUT /api/v1/auth/complete-profile` with `{ "dateOfBirth": "...", "timeOfBirth": "...", "placeOfBirth": "..." }` — Save birth details (Bearer token required; coordinates can be resolved from place)
- `POST /api/v1/auth/login` — Login user (Returns JWT Token)
- `POST /api/v1/auth/forgot-password` with `{ "email": "..." }` — Request a password-reset OTP by email
- `POST /api/v1/auth/reset-password` with `{ "email": "...", "otp": "123456", "newPassword": "..." }` — Verify the OTP and set a new password
- `POST /api/v1/auth/change-password` with `{ "currentPassword": "...", "newPassword": "..." }` — Change password (Protected)
- `PUT /api/v1/auth/fcm-token` with `{ "fcmToken": "..." }` — Register/update this device's FCM token (Protected)
- `DELETE /api/v1/auth/fcm-token` — Unregister this device for push notifications (Protected)
- `GET /api/v1/auth/profile` — Fetch current user profile (Protected)
- `DELETE /api/v1/auth/account` with `{ "reason": "..." }` — Deactivate the signed-in account and schedule permanent deletion after 30 days (Protected)
- `POST /api/v1/auth/account/restore` with `{ "email": "...", "otp": "123456" }` — Verify the emailed code, cancel deletion, and reactivate the account

If a user with a pending deletion signs in using email/password or Google, the login API sends an OTP to the registered email and responds with `needsAccountRestoreOtp: true` instead of issuing a session token. The app should submit that code to `/api/v1/auth/account/restore`. Deletion requests immediately revoke existing sessions. After 30 days, a daily background job permanently removes the user and their saved charts, reports, tarot records, questions, notifications, activity, sessions, analytics summary, and orders. Reactivation is only available before the scheduled deletion time.

### 📜 Privacy Policy & Terms (`/api/v1/legal`)

- `GET /api/v1/legal` — Fetch all published legal documents for the app.
- `GET /api/v1/legal/privacy-policy` — Fetch the published privacy policy.
- `GET /api/v1/legal/terms-and-conditions` — Fetch the published terms and conditions.

Authenticated admins manage these documents under `/api/v1/admin/legal`:

- `GET /api/v1/admin/legal` — List both published and unpublished documents.
- `POST /api/v1/admin/legal` with `{ "type": "privacy-policy", "title": "Privacy Policy", "content": "...", "isPublished": true }` — Create a document.
- `PUT /api/v1/admin/legal/:type` — Update its `title`, `content`, or `isPublished` fields.
- `DELETE /api/v1/admin/legal/:type` — Permanently remove a document.

Supported `type` values are `privacy-policy` and `terms-and-conditions`. `content` is a string; the app can render it as agreed by the client (for example, plain text or HTML).

Users must have date of birth, time of birth, place of birth, and resolved coordinates saved before accessing authenticated calculation features. Until then those endpoints return `403` with `needsProfile: true`; `/api/v1/auth/complete-profile` remains available to finish setup.

### 🔔 Push Notifications

For hosts that cannot safely store multiline environment values, use `FIREBASE_PRIVATE_KEY_BASE64` with the base64-encoded PEM instead of `FIREBASE_PRIVATE_KEY`. Install production dependencies from the app root with `npm ci --omit=dev`, then restart the app.
The backend sends a daily Panchang push notification at **06:00 Asia/Kolkata** to registered FCM device tokens. Configure the Firebase Admin service-account environment variables `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. The mobile app must request notification permission, obtain an FCM token, and send it to `PUT /api/v1/auth/fcm-token` with its user Bearer token. The backend removes tokens Firebase reports as invalid. No FCM job is scheduled when Firebase Admin credentials are missing.

- `POST /api/v1/notifications/send` — Send a notification to the authenticated user's registered device (maximum 5 requests per minute).

Request body:

```json
{
  "title": "Test notification",
  "body": "Push notifications are working."
}
```

The device must first register its FCM token through `PUT /api/v1/auth/fcm-token`. This endpoint only sends to the caller's own device.

### 📜 Kundli & 36 Gunas Matchmaker (`/api/v1/astrology`)
- `POST /api/v1/astrology/kundli` — Swiss Ephemeris Kundli, Lagna, D9, Dasha & Manglik check
- `POST /api/v1/astrology/gun-milan` — 36 Gunas Ashta Koota Matchmaking & compatibility

### 🌞 Hindu Calendar & Drik Panchang (`/api/v1/panchang`)
- `GET /api/v1/panchang/today` — Daily Live Drik Panchang, Vikram Samvat era, Samvatsara, Udaya Tithi, end times, Choghadiya, and festivals. Accepts current location `?latitude=...&longitude=...` (or `?lat=...&lng=...`). If omitted, automatically defaults to user's birth place (`req.user.latitude`, `req.user.longitude`, `req.user.placeOfBirth`), or use `?useBirthPlace=true`.
- `GET /api/v1/panchang/day?date=YYYY-MM-DD` — High-precision Panchang for any specific Gregorian date & location
- `GET /api/v1/panchang/calendar?year=YYYY&month=MM` — Monthly Hindu Calendar grid with Vikram Samvat day-by-day mapping & Vrats
- `GET /api/v1/panchang/sankranti?year=YYYY` — Yearly Solar Sankrantis (Mesha to Meena) with transit times
- `GET /api/v1/panchang/festivals?year=YYYY&month=MM` — Monthly Hindu festivals, Ekadashis, and fasting days

### 🔢 Numerology (`/api/v1/numerology`)
- `POST /api/v1/numerology/calculate` — Life Path & Destiny Number report

### 🔮 Daily Tarot (`/api/v1/tarot`)
- `GET /api/v1/tarot/daily` — Daily Tarot card draw & insight

### 🌟 Horoscope & Category Insights (`/api/v1`)
- `GET /api/v1/horoscope/daily?sign=Libra` — Daily horoscope (Overview, Career, Love, Wealth)
- `GET /api/v1/category/love` — Category dedicated forecasts (Love, Career, Money, Health, Vastu, Remedies)

### 📄 Reports (`/api/v1/reports`)
- `GET /api/v1/reports` — Fetch all saved astrology reports
#   r e v e  
 