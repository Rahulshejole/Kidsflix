# KidsFlix Setup Guide

Step-by-step instructions to configure Firebase, TMDB, and local development for KidsFlix Hub.

## 1. TMDB API Setup

1. Create or sign in to a [TMDB](https://www.themoviedb.org/) account.
2. Go to **Settings > API** ([https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)).
3. Request a **Developer** API key (v3 auth) and copy your API key.

## 2. Firebase Setup

### 2.1 Create Project & Web App Credentials

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a project (for example, `kidsflix`).
2. In Project Overview, add a **Web (`</>`)** app and copy the generated config fields:
   - `apiKey` -> `VITE_FIREBASE_API_KEY`
   - `authDomain` -> `VITE_FIREBASE_AUTH_DOMAIN`
   - `projectId` -> `VITE_FIREBASE_PROJECT_ID`
   - `storageBucket` -> `VITE_FIREBASE_STORAGE_BUCKET`
   - `messagingSenderId` -> `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `appId` -> `VITE_FIREBASE_APP_ID`

### 2.2 Enable Authentication

1. Open **Authentication > Sign-in method**.
2. Enable **Email/Password** and save.
3. Under **Authentication > Settings > Authorized domains**, make sure `localhost` is listed for local development.

### 2.3 Optional Firestore Setup (If Extending Beyond Local Watchlist)

> Note: In the current codebase, `src/firebase/watchlist.ts` persists the watchlist in browser `localStorage` (`kidsflix_watchlist`). If you extend the app to sync watchlists in Firestore, create a Firestore database in production mode with user-scoped rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /watchlists/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

### 2.4 Firebase Admin Service Account (Optional Backend Auth Routes)

Required only if using `/api/auth/verify-token`, `/api/auth/profile`:

1. Go to **Project Settings > Service Accounts**.
2. Click **Generate New Private Key** and store the downloaded JSON securely outside the repository.
3. Stringify the JSON onto a single line for `FIREBASE_SERVICE_ACCOUNT_KEY` in `backend/.env`.

## 3. Local Development Setup

### 3.1 Frontend

```bash
npm install
cp .env.example .env
```

Edit `.env` (never commit this file):

```env
VITE_BACKEND_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Start the frontend dev server:

```bash
npm run dev
```

Frontend runs at `http://localhost:8080`.

### 3.2 Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` (never commit this file):

```env
NODE_ENV=development
PORT=5000
FRONTEND_URLS=http://localhost:8080,http://localhost:8081
TMDB_API_KEY=your_tmdb_api_key
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

Start the backend dev server:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`. Verify with `GET http://localhost:5000/health`.

## 4. Verification & Troubleshooting

- **Movies not loading**: Verify `TMDB_API_KEY` in `backend/.env` and check network requests in browser DevTools.
- **`auth/configuration-not-found` or Firebase login error**: Confirm all `VITE_FIREBASE_*` values in `.env` belong to an active Firebase project with the relevant Email/Password or Google provider enabled. Add the local development host to Authorized domains if required for Google sign-in.
- **CORS error from backend**: Ensure `FRONTEND_URLS` or `FRONTEND_URL` includes your frontend origin (in non-production mode `http://localhost:8080` and `http://localhost:8081` remain allowed automatically).
- **Backend `/api/auth/*` returns `503`**: Confirm `FIREBASE_SERVICE_ACCOUNT_KEY` and `FIREBASE_PROJECT_ID` are set in `backend/.env`.
