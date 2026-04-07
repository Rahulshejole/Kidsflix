# KidsFlix Quick Start Cheatsheet

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 18+
- Firebase account (free)
- TMDB API key (free)

### Option 1: Local Development (Fastest)

```bash
# 1. Clone and install
git clone <repo>
cd kidsflix-hub-main
npm install

# 2. Setup Firebase
# - Create project at firebase.google.com
# - Get web config
# - Create .env with Firebase keys

cat > .env << EOF
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_TMDB_API_KEY=your_tmdb_key
VITE_BACKEND_URL=http://localhost:5000
EOF

# 3. Setup Backend
cd backend
npm install
cp .env.example .env
# Edit .env with credentials
npm run dev &

# 4. Run Frontend
cd ..
npm run dev

# Open http://localhost:5173
```

### Option 2: Deploy to Production (10 minutes)

```bash
# 1. Backend → Render
#    - Go to render.com
#    - New Web Service from GitHub
#    - Set env vars
#    - Deploy

# 2. Frontend → Vercel
#    - Go to vercel.com
#    - Import GitHub repo
#    - Set env vars
#    - Deploy

# Your live URL: https://kidsflix.vercel.app
```

---

## 📋 Environment Variables

### Frontend (.env or .env.production)
```env
VITE_TMDB_API_KEY=                    # From TMDB
VITE_BACKEND_URL=http://localhost:5000 # Backend URL
VITE_FIREBASE_API_KEY=                # From Firebase
VITE_FIREBASE_AUTH_DOMAIN=            # your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=             # From Firebase
VITE_FIREBASE_STORAGE_BUCKET=         # your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=    # From Firebase
VITE_FIREBASE_APP_ID=                 # From Firebase
```

### Backend (.env in backend/)
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
VITE_TMDB_API_KEY=                    # From TMDB
VITE_FIREBASE_PROJECT_ID=             # From Firebase
FIREBASE_SERVICE_ACCOUNT_KEY=         # Service account JSON
```

---

## 🔑 How to Get Each Credential

| Credential | Where | How |
|-----------|-------|-----|
| **TMDB API Key** | TMDB | Settings > API > Request Key |
| **Firebase Keys** | Firebase | Project Settings > Your apps > Web app |
| **Service Account** | Firebase | Project Settings > Service Accounts > Generate Key |

---

## 📚 Essential Files

| File | Purpose |
|------|---------|
| `SETUP_GUIDE.md` | Detailed step-by-step setup |
| `DEPLOYMENT.md` | Production deployment |
| `PRODUCTION.md` | Feature overview |
| `backend/README.md` | Backend API docs |

---

## 🧪 Test Locally

```bash
# Sign up with test account
# Email: test@example.com
# Password: TestPassword123

# Test features:
# 1. Browse movies (home page)
# 2. Search for a movie (navbar)
# 3. Add to watchlist (movie details)
# 4. View watchlist (navbar icon)
# 5. Check recommendations (movie details)
# 6. Verify data persists (refresh page)
```

---

## 🐛 Quick Debug

```bash
# Frontend issues?
# Check: http://localhost:5173
# Open: F12 (browser console)
# Look for: Red errors

# Backend issues?
# Check: http://localhost:5000/health
# Should show: {"status":"ok"}

# Firebase issues?
# Go to: Firebase Console
# Check: Authentication > Users
# Check: Firestore > Data

# API issues?
# Backend logs: `npm run dev` output
# Frontend logs: Browser console (F12)
```

---

## 🚢 Deploy Workflow

```bash
# 1. Make changes
git add .
git commit -m "Your message"
git push origin main

# Frontend auto-deploys on Vercel
# Backend auto-deploys on Render
# No manual deployment needed!

# Check status:
# Vercel: https://vercel.com/dashboard
# Render: https://dashboard.render.com
```

---

## 📊 API Endpoints Live

```bash
# Health
curl http://localhost:5000/health

# Get kids movies
curl http://localhost:5000/api/tmdb/kids-movies

# Search
curl http://localhost:5000/api/tmdb/search?q=toy%20story

# Get movie details
curl http://localhost:5000/api/tmdb/movie/550

# Get recommendations
curl http://localhost:5000/api/tmdb/recommendations/550
```

---

## 🎯 Feature Checklist

- [ ] Sign up works
- [ ] Login works
- [ ] Movies load on home
- [ ] Search works (live dropdown)
- [ ] Add to watchlist works
- [ ] Watchlist page shows movies
- [ ] Remove from watchlist works
- [ ] Watchlist persists after refresh
- [ ] Recommendations load on details page
- [ ] Age filters work
- [ ] Hindi dubbed badge shows
- [ ] Logout works

---

## 🔒 Security Checklist

- [ ] Firebase keys in .env only
- [ ] Service account key in .env only
- [ ] No secrets in code
- [ ] Firestore rules updated
- [ ] CORS configured for your domain
- [ ] Backend env vars set
- [ ] Frontend env vars set

---

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| "Can't sign up" | Check Firebase Email/Password enabled |
| "Movies not loading" | Verify TMDB_API_KEY in .env |
| "Backend not connecting" | Check VITE_BACKEND_URL + backend running |
| "Watchlist not saving" | Check Firestore rules + user authenticated |
| "CORS error" | Check FRONTEND_URL in backend .env |
| "Can't deploy" | Check env vars in Vercel/Render |
| "Slow loading" | Render free tier sleeps - upgrade or wait |

---

## 📞 Getting Help

1. **Check docs:**
   - SETUP_GUIDE.md
   - DEPLOYMENT.md
   - PRODUCTION.md

2. **Check logs:**
   - Browser console (F12)
   - Backend terminal
   - Vercel dashboard
   - Render dashboard

3. **Check code:**
   - Comments in source
   - Error messages
   - Network tab in DevTools

---

## ⏱️ Timing

| Task | Time |
|------|------|
| Local setup | 5 min |
| Test locally | 5 min |
| Deploy backend | 5 min |
| Deploy frontend | 5 min |
| **Total** | **20 min** |

---

## 🎉 Success Indicators

✅ You should see:
- Frontend running at localhost:5173
- Backend health check responds
- Firebase console shows users
- Firestore has watchlist document
- Vercel shows deployment
- Render shows backend running

---

## 🚀 Next Steps

1. ✅ Get credentials (Firebase, TMDB)
2. ✅ Setup locally (follow SETUP_GUIDE.md)
3. ✅ Test locally
4. ✅ Deploy (follow DEPLOYMENT.md)
5. ✅ Share your live app!

---

**You've got this! 🎬**

Need help? Check SETUP_GUIDE.md or DEPLOYMENT.md for detailed instructions.
