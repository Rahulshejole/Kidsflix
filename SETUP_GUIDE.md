# KidsFlix Setup Guide

Complete step-by-step guide to set up the production-grade KidsFlix platform.

## Table of Contents
1. [Firebase Setup](#firebase-setup)
2. [TMDB API Setup](#tmdb-api-setup)
3. [Local Development](#local-development)
4. [Production Deployment](#production-deployment)

---

## Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name: `kidsflix` and click **Continue**
4. Select or create a Google Cloud project
5. Enable/Disable Google Analytics (optional)
6. Click **Create project** and wait for setup

### Step 2: Get Web App Credentials

1. In Firebase project overview, click **</> Web** icon to add web app
2. Register app name: `kidsflix-web`
3. Firebase will generate config object:
   ```javascript
   {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   }
   ```
4. Copy these values for `.env` file

### Step 3: Enable Authentication

1. Go to **Authentication** tab
2. Click **Get started**
3. Under "Sign-in method", enable:
   - ✅ Email/Password
4. (Optional) Enable Google Sign-in for easy testing
5. Click Save

### Step 4: Create Firestore Database

1. Go to **Firestore Database**
2. Click **+ Create database**
3. Select **Production mode**
4. Choose region closest to you
5. Click **Create**

### Step 5: Set Firestore Security Rules

1. In Firestore, go to **Rules** tab
2. Replace default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own watchlist
    match /watchlists/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

3. Click **Publish**

### Step 6: Get Service Account Key (For Backend)

⚠️ **This is sensitive! Keep it secret!**

1. Go to **Project Settings** (gear icon)
2. Select **Service Accounts** tab
3. Select **Node.js** under SDK setup and configuration
4. Click **Generate New Private  Key**
5. JSON file downloads - keep this safe!
6. Content will look like:
   ```json
   {
     "type": "service_account",
     "project_id": "YOUR_PROJECT_ID",
     "private_key": "-----BEGIN PRIVATE KEY-----...",
     "client_email": "firebase-adminsdk-...@YOUR_PROJECT_ID.iam.gserviceaccount.com",
     ...
   }
   ```

---

## TMDB API Setup

### Step 1: Create TMDB Account

1. Go to [TMDB](https://www.themoviedb.org/)
2. Click **Sign Up** (top right)
3. Enter email, username, password
4. Verify email

### Step 2: Request API Key

1. Go to [TMDB Settings > API](https://www.themoviedb.org/settings/api)
2. Accept terms and conditions
3. Click **Create** → **Developer**
4. Fill in application details:
   - **Application Name**: KidsFlix
   - **Application URL**: https://yourdomain.com (or localhost:5173)
   - **Application Summary**: Kids movie streaming platform
5. Accept terms
6. Submit and wait for approval (instant/1-2 hours)

### Step 3: Copy API Key

1. Go back to Settings > API
2. Copy your **API Key (v3 auth)**
3. This goes in `VITE_TMDB_API_KEY`

---

## Local Development

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/kidsflix.git
cd kidsflix-hub-main
```

### Step 2: Frontend Setup

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Fill in `.env`:

```env
# Get from TMDB
VITE_TMDB_API_KEY=your_tmdb_api_key

# Get from Firebase Console (Web app config)
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID

# Backend URL
VITE_BACKEND_URL=http://localhost:5000
```

**Get these values:**
- **TMDB API Key**: [TMDB Settings > API](https://www.themoviedb.org/settings/api)
- **Firebase values**: Firebase Console > Project Settings > Your apps > Web app

### Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env
nano .env
```

Fill in `backend/.env`:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

# From TMDB
VITE_TMDB_API_KEY=your_tmdb_api_key

# From Firebase Service Account JSON
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}'
```

For `FIREBASE_SERVICE_ACCOUNT_KEY`, paste the entire service account JSON as a string (remove newlines or use JSON escaped format).

### Step 4: Run Development Servers

**Terminal 1 - Frontend:**
```bash
cd /path/to/kidsflix
npm run dev
```
→ Opens on http://localhost:5173

**Terminal 2 - Backend:**
```bash
cd /path/to/kidsflix/backend
npm run dev
```
→ Runs on http://localhost:5000

### Step 5: Test Locally

1. Open http://localhost:5173
2. Click **Sign In** button
3. Enter test account:
   - Email: `test@example.com`
   - Password: `TestPassword123`
4. Explore movies and add to watchlist
5. Check browser console for errors (F12)

---

## Production Deployment

### Prerequisites

- GitHub account with pushed code
- Vercel account (free)
- Render account (free tier)
- Firebase credentials (from setup above)

### Step 1: Deploy Backend (Render)

#### 1.1 Prepare Backend

Push code to GitHub:
```bash
git add .
git commit -m "Add production backend"
git push origin main
```

#### 1.2 Create Render Service

1. Go to [Render](https://render.com/)
2. Sign in with GitHub
3. Click **New +** → **Web Service**
4. Connect your GitHub repository
5. Configure:
   - **Name**: `kidsflix-backend`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free (or Starter)
6. Click **Create Web Service**

#### 1.3 Add Environment Variables

In Render dashboard, go to your service > **Environment**:

```
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://kidsflix.vercel.app
VITE_TMDB_API_KEY=<your_tmdb_key>
VITE_FIREBASE_PROJECT_ID=<your_project_id>
FIREBASE_SERVICE_ACCOUNT_KEY=<entire_json_as_string>
```

Deployment starts automatically! ✅

**Note backend URL:** `https://kidsflix-backend.onrender.com`

### Step 2: Deploy Frontend (Vercel)

#### 2.1 Update Frontend .env.production

Create `.env.production` in root:

```env
VITE_TMDB_API_KEY=<your_tmdb_key>
VITE_BACKEND_URL=https://kidsflix-backend.onrender.com
VITE_FIREBASE_API_KEY=<firebase_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_project>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<sender_id>
VITE_FIREBASE_APP_ID=<app_id>
```

#### 2.2 Create  Vercel Project

1. Go to [Vercel](https://vercel.com/)
2. Sign in with GitHub
3. Click **Add New** → **Project**
4. Select your GitHub repository
5. Configure:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Click **Deploy**

#### 2.3 Add Environment Variables

In Vercel, go to Project Settings > Environment Variables:

Add each variable for Production environment:
- `VITE_TMDB_API_KEY`
- `VITE_BACKEND_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Deploy again to apply! ✅

**Your live URL:** `https://kidsflix.vercel.app`

### Step 3: Firebase Domain Authorization

1. Go to Firebase Console > Authentication > Settings
2. Scroll to **Authorized domains**
3. Add (Vercel generates wildly, so add both):
   - `kidsflix.vercel.app`
   - `*.vercel.app`

### Step 4: Test Production

1. Visit https://kidsflix.vercel.app
2. Sign up with test email
3. Add movies to watchlist
4. Verify data persists after page refresh
5. Check recommendations load correctly

## Common Issues & Solutions

### "Firebase: Auth (auth/configuration-not-found)"
**Solution**: Check Firebase credentials in .env match your project

### "CORS error from backend"
**Solution**: 
- Verify `FRONTEND_URL` in backend matches your Vercel domain
- Restart backend after changing env vars

### "Movies not loading"
**Solution**:
- Check TMDB API key is correct
- Visit [TMDB Status](https://status.themoviedb.org/) to ensure API is up
- Check backend logs

### "Watchlist not saving"
**Solution**:
- Verify Firestore rules are updated
- Check user is authenticated (F12 Console)
- Verify Firestore database exists

### "Slow loading"
**Solution**:
- Free tier Render goes to sleep after 15 mins - upgrade to Starter
- Check TMDB API rate limits (3-4 requests/sec)
- Enable caching in backend

## Next Steps

After deployment:

1. **Monitor** - Check Render & Vercel dashboards for errors
2. **Test thoroughly** - Try all features in production
3. **Promote** - Share your live app!
4. **Scale** - Upgrade tiers if needed for speed
5. **Add features** - Authentication, social features, more recommendations

## Support

- Frontend issues → Check Vercel logs
- Backend issues → Check Render logs
- Firebase issues → Check Firebase Console
- TMDB issues → Check TMDB API status

## Quick Reference

| Service | Free Tier | Link |
|---------|-----------|------|
| Vercel | ✅ 100GB/mo | https://vercel.com |
| Render | ✅ 750hrs/mo | https://render.com |
| Firebase | ✅ Generous | https://firebase.google.com |
| TMDB API | ✅ Free | https://www.themoviedb.org/settings/api |

---

🎉 **You're now live with a production-grade OTT platform!**
