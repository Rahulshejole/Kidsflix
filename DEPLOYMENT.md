# KidsFlix Production Deployment Guide

This guide covers deploying KidsFlix frontend and backend to production.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (Vercel)                      │
│  React 18 + Vite + TypeScript + Tailwind + shadcn/ui   │
└──────────────┬──────────────────────────────────────────┘
               │ HTTPS
┌──────────────▼──────────────────────────────────────────┐
│               Backend (Render/Railway)                   │
│  Node.js + Express + Firebase Admin + Smart Cache       │
└──────────────┬──────────────────────────────────────────┘
               │
     ┌─────────┴─────────────┐
     │                       │
┌────▼────────┐    ┌────────▼──────┐
│  Firestore  │    │  TMDB API     │
│  (Watchlist)│    │  (Movies)     │
└─────────────┘    └───────────────┘
```

## Prerequisites

- GitHub account
- Vercel account (free)
- Render.com or Railway account (free tier available)
- Firebase project (free tier)
- TMDB API key (free)

## Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `kidsflix`
4. Enable Google Analytics (optional)
5. Create project

### 1.2 Enable Authentication

1. In Firebase, go to Authentication
2. Click "Get started"
3. Enable "Email/Password" method
4. Enable "Google" (optional, for social login)

### 1.3 Setup Firestore

1. Go to Firestore Database
2. Click "Create database"
3. Start in production mode
4. Select region closest to you
5. Create

### 1.4 Add Firestore Security Rules

In Firestore Rules panel, replace with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /watchlists/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

### 1.5 Get Credentials

1. Go to Project Settings > Service Accounts
2. Click "Generate New Private Key"
3. Save the JSON file (keep this secret!)
4. Copy Web app credentials from Overview

## Step 2: Backend Deployment (Render)

### 2.1 Prepare Backend

1. Push code to GitHub
2. Go to [Render.com](https://render.com/)
3. Sign in with GitHub
4. Click "New +"
5. Select "Web Service"
6. Connect GitHub repository
7. Configure:

```
Name: kidsflix-backend
Environment: Node
Build Command: npm install && npm run build
Start Command: npm start
Plan: Free (or Starter)
```

### 2.2 Set Environment Variables

In Render dashboard, go to Environment:

```
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://kidsflix.vercel.app (your frontend domain)
VITE_TMDB_API_KEY=<your_tmdb_key>
VITE_FIREBASE_PROJECT_ID=<your_project_id>
FIREBASE_SERVICE_ACCOUNT_KEY=<paste_entire_json_as_string>
```

### 2.3 Deploy

Click "Create Web Service" - deployment starts automatically

Note backend URL: https://kidsflix-backend.onrender.com

## Step 3: Frontend Deployment (Vercel)

### 3.1 Update Frontend Environment

Update `.env.production`:

```env
VITE_TMDB_API_KEY=<your_tmdb_key>
VITE_BACKEND_URL=https://kidsflix-backend.onrender.com
VITE_FIREBASE_API_KEY=<firebase_web_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_project>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<sender_id>
VITE_FIREBASE_APP_ID=<app_id>
```

### 3.2 Deploy to Vercel

1. Go to [Vercel](https://vercel.com/)
2. Click "Add New" > "Project"
3. Import GitHub repository
4. Configure:
   - Framework: Vite
   - Build Command: npm run build
   - Output Directory: dist

### 3.3 Set Environment Variables

In Vercel project settings > Environment Variables:

```
VITE_TMDB_API_KEY=<your_key>
VITE_BACKEND_URL=https://kidsflix-backend.onrender.com
VITE_FIREBASE_API_KEY=<key>
VITE_FIREBASE_AUTH_DOMAIN=<domain>
VITE_FIREBASE_PROJECT_ID=<id>
VITE_FIREBASE_STORAGE_BUCKET=<bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<id>
VITE_FIREBASE_APP_ID=<id>
```

### 3.4 Deploy

Click "Deploy" - takes ~1-2 minutes

## Step 4: Firebase CORS Setup

Add your Vercel domain to Firebase allowed domains:

1. Go to Firebase Authentication > Settings
2. Scroll to "Authorized domains"
3. Add `kidsflix.vercel.app` (or your domain)

## Step 5: Testing Production

1. Visit your Vercel domain: https://kidsflix.vercel.app
2. Test sign up / login
3. Test adding movies to watchlist
4. Check browser console for any errors

## Troubleshooting

### "CORS error"
- Check FRONTEND_URL in backend matches your Vercel domain
- Verify Firestore rules allow authentication
- Check browser Network tab for cross-origin issues

### "Firebase initialization error"
- Verify all Firebase environment variables are set correctly
- Check Firebase project exists and is active

### "Movies not loading"
- Verify TMDB_API_KEY is correct
- Check backend health: https://backend-url/health
- Check network requests in browser DevTools

### "Watchlist not persisting"
- Verify Firestore security rules are correct
- Check user is authenticated
- Review browser localStorage settings

## Monitoring

### Backend Logs

View in Render dashboard:
- Click your service
- Go to Logs tab
- Stream real-time logs

### Firebase Logs

In Firebase Console:
- Go to Firestore > Logs
- See all database operations

### Vercel Analytics

In Vercel dashboard:
- View deployment history
- Monitor performance metrics

## Scaling for Production

### Current Setup

- Single Node.js instance (Render free tier)
- Single Firestore instance
- In-memory caching

### For High Traffic

1. **Backend**: Upgrade Render to Standard tier
2. **Database**: Enable Firestore sharding
3. **Caching**: Add Redis layer
4. **CDN**: Enable Vercel edge caching

## Security Checklist

- [ ] Firebase security rules restrict database access
- [ ] CORS only allows your domain
- [ ] Environment variables don't expose API keys
- [ ] Passwords never stored in client-side cache
- [ ] Rate limiting enabled on backend (TODO)
- [ ] HTTPS enforced everywhere
- [ ] Regular dependency updates

## Continuous Deployment

Both Vercel and Render auto-deploy on:
- Git push to main branch
- Pull request merge
- Manual redeploy button

No manual deployment needed!

## Support & Debugging

### Common Issues

1. **"Page not loading"** - Check Vercel deployment status
2. **"Login not working"** - Check Firebase credentials
3. **"Slow loading"** - Check TMDB API quota
4. **"Movies not found"** - Verify TMDB API key has discover access

### Getting Help

- Vercel Docs: https://vercel.com/docs
- Render Docs: https://render.com/docs
- Firebase Docs: https://firebase.google.com/docs
- TMDB Docs: https://www.themoviedb.org/settings/api

---

**Deployment complete! 🎉**

Your KidsFlix platform is live and production-ready!
