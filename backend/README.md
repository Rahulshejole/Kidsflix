# KidsFlix Backend

Production-grade Node.js + Express backend for the KidsFlix OTT platform.

## Features

- **TMDB API Proxy**: Secure proxy for TMDB API calls with caching
- **Caching Layer**: Built-in Node Cache (configurable for Redis)
- **AI Recommendations**: Smart recommendation engine based on:
  - User watchlist
  - Genre preferences
  - Rating similarity
  - Popularity scores
- **Firebase Integration**: User authentication and profile management
- **Rate Limiting Ready**: Prepared for production deployment
- **Error Handling**: Comprehensive error handling and logging

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your credentials:

```env
VITE_TMDB_API_KEY=your_key
VITE_FIREBASE_PROJECT_ID=your_project
FIREBASE_SERVICE_ACCOUNT_KEY=your_service_account_json
```

### 3. Development Server

```bash
npm run dev
```

Server will start on `http://localhost:5000`

### 4. Build for Production

```bash
npm run build
npm start
```

## API Endpoints

### TMDB Proxy Endpoints

```
GET  /api/tmdb/kids-movies
GET  /api/tmdb/movies-by-age?age=5%2B
GET  /api/tmdb/search?q=toy%20story
GET  /api/tmdb/movie/:id
GET  /api/tmdb/recommendations/:id
GET  /api/tmdb/trending
```

### Recommendation Endpoints

```
POST /api/recommendations/personalized
GET  /api/recommendations/similar/:movieId
GET  /api/recommendations/batch?ids=1,2,3
```

### Authentication Endpoints

```
POST /api/auth/verify-token
GET  /api/auth/profile
PUT  /api/auth/profile
```

## Caching Strategy

- **Kids Movies**: 1 hour (3600s)
- **Search Results**: 30 minutes (1800s)
- **Movie Details**: 2 hours (7200s)
- **Movie Recommendations**: 2 hours (7200s)
- **Trending Movies**: 6 hours (21600s)

## Production Deployment

### Render.com

1. Connect GitHub repository
2. Create new Web Service
3. Select Node.js environment
4. Set environment variables
5. Deploy

### Railway

1. Link GitHub repository
2. Create new project
3. Add environment variables
4. Deploy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## Scaling & Performance

### Current Architecture

- Node Cache (in-memory, single instance)
- Suitable for: MVP, small teams

### Production Architecture

Replace with Redis for distributed caching:

```typescript
// For Redis: Install redis package
// const redis = require('redis');
// const client = redis.createClient();
```

## Monitoring & Logging

The server logs all requests with timestamp, method, and path:

```
[2024-04-07T10:30:45.123Z] GET /api/tmdb/kids-movies
[2024-04-07T10:30:46.456Z] GET /api/tmdb/movie/550
```

## Error Handling

All errors are normalized to:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "status": 400
}
```

## Contributing

1. Create feature branch
2. Make changes
3. Test locally
4. Push and create PR

## License

MIT
