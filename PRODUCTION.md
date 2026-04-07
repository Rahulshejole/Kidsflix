# KidsFlix – Production-Grade OTT Platform

A Netflix-style movie streaming platform for kids with AI recommendations, authentication, and production-ready deployment.

## 🎯 Features

### Core Features
- ✅ **Smart Movie Discovery** - AI-powered recommendations based on watchlist
- ✅ **Kids Safety First** - Strict content filtering (U-certified Indian movies only)
- ✅ **User Authentication** - Firebase email/password signup and login
- ✅ **Persistent Watchlist** - Cloud-synced via Firestore
- ✅ **Age-Based Filtering** - Content recommendations for 5+, 7+, 13+
- ✅ **Hindi Dubbed Detection** - Identifies dubbed movies automatically
- ✅ **Live Search** - Debounced search with dropdown suggestions

### Advanced Features
- ✅ **Backend API** - Node.js/Express proxy with caching
- ✅ **AI Recommendation Engine** - Genre + rating + popularity scoring
- ✅ **Performance Caching** - In-memory cache with TTL support
- ✅ **Firestore Integration** - Persistent user data
- ✅ **Production Deployment** - Vercel (frontend) + Render (backend)

## 📋 Architecture

```
┌─────────────────────────────────────────────┐
│  React 18 + Vite + TypeScript + Tailwind   │
│  (Frontend - Deployed on Vercel)            │
└──────┬──────────────────────────────────┬───┘
       │ HTTPS/JSON                       │
   ┌───▼──────────────────────────┐  ┌───▼───────┐
   │ Node.js + Express + Firebase │  │ Firestore │
   │ (Backend - Deployed on Render)   │ (Watchlist)
   └───┬──────────────────────────┘  └───────────┘
       │
       └───────────────────────┬────────────────┐
                               │                │
                         ┌─────▼─────┐   ┌────▼────┐
                         │ TMDB API  │   │  Redis  │
                         │(Movies)   │   │ (Cache) │
                         └───────────┘   └─────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project
- TMDB API key

### 1. Frontend Setup

```bash
npm install
cp .env.example .env
# Fill in your credentials in .env
npm run dev
```

Frontend runs on: http://localhost:5173

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your credentials
npm run dev
```

Backend runs on: http://localhost:5000

### 3. Open in browser

Visit http://localhost:5173 and sign up!

## 📦 Project Structure

```
kidsflix-hub-main/
├── src/
│   ├── firebase/                    # Firebase auth & Firestore
│   │   ├── config.ts               # Firebase initialization
│   │   ├── AuthContext.tsx         # Auth context provider
│   │   └── watchlist.ts            # Firestore watchlist ops
│   ├── api/
│   │   ├── tmdb.ts                 # TMDB API client
│   │   └── backend.ts              # Backend API client
│   ├── components/
│   │   ├── Navbar.tsx              # User profile + auth
│   │   ├── LiveSearchDropdown.tsx   # Search UI
│   │   ├── AgeFilterButtons.tsx     # Age filtering
│   │   ├── Recommendations.tsx      # Recommendation section
│   │   └── ProtectedRoute.tsx       # Protected route wrapper
│   ├── pages/
│   │   ├── Auth.tsx                # Login/Signup page
│   │   ├── Index.tsx               # Home (with age filters)
│   │   ├── MovieDetails.tsx        # Movie details (with watchlist)
│   │   └── Watchlist.tsx           # Watchlist page
│   └── App.tsx                      # App root with routes
│
├── backend/                         # Node.js backend
│   ├── src/
│   │   ├── server.ts               # Express app
│   │   ├── services/
│   │   │   ├── tmdb.ts             # TMDB service
│   │   │   ├── recommendations.ts  # Recommendation engine
│   │   │   └── cache.ts            # Caching service
│   │   ├── routes/
│   │   │   ├── tmdb.ts             # TMDB endpoints
│   │   │   ├── recommendations.ts  # Recommendation endpoints
│   │   │   └── auth.ts             # Auth endpoints
│   │   └── middleware/
│   │       ├── logger.ts           # Request logging
│   │       └── errorHandler.ts     # Error handling
│   ├── Dockerfile                  # Docker image
│   ├── render.yaml                 # Render deployment config
│   └── README.md                   # Backend docs
│
├── docker-compose.yml              # Local dev with Docker
├── vercel.json                     # Vercel deployment config
├── DEPLOYMENT.md                   # Deployment guide
└── README.md                       # This file
```

## 🔑 Key Files

### Frontend Auth
- `src/firebase/config.ts` - Firebase init
- `src/firebase/AuthContext.tsx` - Auth provider
- `src/pages/Auth.tsx` - Login/signup UI

### Backend API
- `backend/src/server.ts` - Express app
- `backend/src/services/` - Business logic
- `backend/src/routes/` - API endpoints

### Configuration
- `.env.example` - Frontend env template
- `.env.example` → `.env.production` - Production env
- `backend/.env.example` - Backend env template
- `vercel.json` - Vercel config
- `backend/render.yaml` - Render config

## 🔐 Environment Variables

### Frontend (.env)

```env
VITE_TMDB_API_KEY=<your_key>
VITE_BACKEND_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=<key>
VITE_FIREBASE_AUTH_DOMAIN=<domain>
VITE_FIREBASE_PROJECT_ID=<project_id>
VITE_FIREBASE_STORAGE_BUCKET=<bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<sender_id>
VITE_FIREBASE_APP_ID=<app_id>
```

### Backend (backend/.env)

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
VITE_TMDB_API_KEY=<your_key>
VITE_FIREBASE_PROJECT_ID=<project_id>
FIREBASE_SERVICE_ACCOUNT_KEY=<json_string>
```

## 📚 API Reference

### Backend Endpoints

```
GET  /health                           # Health check
GET  /api/tmdb/kids-movies             # Get kids movies
GET  /api/tmdb/movies-by-age?age=5%2B  # Get by age
GET  /api/tmdb/search?q=toy%20story    # Search
GET  /api/tmdb/movie/:id               # Movie details
GET  /api/tmdb/recommendations/:id     # Similar movies
POST /api/recommendations/personalized # AI recommendations
GET  /api/auth/profile                 # Get user profile
```

## 🎬 Features Deep Dive

### 1. Authentication

Email/password signup with Firebase:

```typescript
const { user, login, signup, logout } = useAuth();

// Sign up
await signup('user@example.com', 'password123', 'John Doe');

// Login
await login('user@example.com', 'password123');

// Logout
await logout();
```

### 2. Watchlist Management

Firestore-backed persistent watchlist:

```typescript
import { addMovieToWatchlist, removeMovieFromWatchlist } from '@/firebase/watchlist';

// Add to watchlist
await addMovieToWatchlist(user, movieId, title, poster);

// Remove from watchlist
await removeMovieFromWatchlist(user, movieId);
```

### 3. AI Recommendations

Smart algorithm based on:
- Genre matching (40% weight)
- Rating similarity (30% weight)
- Popularity (20% weight)
- Vote average bonus (10% weight)

```typescript
const { recommendations } = await backendAPI.getPersonalizedRecommendations(
  watchlistIds,
  availableMovieIds,
  10
);
```

### 4. Content Filtering

Strict multi-layer filtering:
- Hindi language only
- Animation + Family genres
- Indian certification
- U-rating maximum
- Age-based genre scaling

## 📈 Performance

### Caching Strategy
- Kids Movies: 1 hour
- Search Results: 30 minutes
- Movie Details: 2 hours
- Trending: 6 hours

### Optimization
- Debounced live search (300ms)
- Parallel API calls with Promise.all()
- Image optimization (w1280, w500, w92)
- Lazy loading components
- Shimmer loading skeletons

## 🚢 Deployment

### Frontend (Vercel)

1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Auto-deploy on git push

See `DEPLOYMENT.md` for details.

### Backend (Render)

1. Push to GitHub
2. Create web service on Render
3. Set environment variables
4. Deploy

## 🧪 Testing

### Run Tests

```bash
npm run test          # Run once
npm run test:watch   # Watch mode
```

### Test Coverage

- Component tests (React Testing Library)
- E2E tests (Playwright)
- API integration tests

## 🛠️ Development

### Available Scripts

```bash
npm run dev         # Start dev server
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint
npm run type-check  # TypeScript check

# Backend
cd backend
npm run dev         # Start backend dev server
npm run build       # Build backend
npm start          # Run production
```

### Code Quality

- TypeScript: Strict mode enabled
- ESLint: React hooks, refresh plugins
- Prettier: Configured (optional)
- Vitest: Unit testing

## 🔒 Security

- ✅ Firebase auth with secure tokens
- ✅ Firestore security rules by user ID
- ✅ Environment variables for secrets
- ✅ CORS restricted to frontend domain
- ✅ HTTPS enforced on Vercel/Render
- ✅ Rate limiting ready (TODO: implement)

## 🐛 Troubleshooting

### "Login not working"
- Check Firebase credentials in .env
- Verify Firebase project exists
- Check Firestore security rules

### "Backend not connecting"
- Verify VITE_BACKEND_URL in frontend .env
- Check backend is running on correct port
- Check CORS settings in backend

### "Movies not loading"
- Verify TMDB API key is correct
- Check TMDB API quota
- Check backend cache status

### "Watchlist not persisting"
- Verify Firestore is initialized
- Check user is authenticated
- Review browser console for errors

## 📖 Documentation

- `DEPLOYMENT.md` - Production deployment guide
- `backend/README.md` - Backend API docs
- `src/firebase/` - Firebase integration docs
- Code comments for complex logic

## 🎓 Learning Resources

- [Firebase Docs](https://firebase.google.com/docs/)
- [React Query](https://tanstack.com/query/latest/)
- [TMDB API](https://www.themoviedb.org/settings/api)
- [Express.js](https://expressjs.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## 📝 License

MIT License - See LICENSE file

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🎉 Status

✅ **Production Ready**

- All features implemented
- TypeScript validation passed
- Deployment configured
- Security best practices applied
- Performance optimized
- Ready for deployment!

## 📧 Support

For issues or questions:
1. Check troubleshooting section
2. Review documentation
3. Check code comments
4. Open GitHub issue

---

**Made with ❤️ for kids movie enthusiasts**

**Last Updated:** April 7, 2026
