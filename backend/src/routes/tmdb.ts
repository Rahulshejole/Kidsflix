import { Router, Request, Response, NextFunction } from 'express';
import { tmdbService } from '../services/tmdb.js';
import { cacheService, CACHE_KEYS } from '../services/cache.js';

const router = Router();

/**
 * Get Indian kids movies
 * GET /api/tmdb/kids-movies?page=1
 */
router.get('/kids-movies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;

    // Check cache first
    const cacheKey = CACHE_KEYS.KIDS_MOVIES;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const movies = await tmdbService.getIndianKidsMovies(page);

    // Cache for 1 hour
    cacheService.set(cacheKey, movies, 3600);

    res.json(movies);
  } catch (error) {
    next(error);
  }
});

/**
 * Get movies by age category
 * GET /api/tmdb/movies-by-age?age=5%2B&page=1
 */
router.get('/movies-by-age', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const age = (req.query.age as '5+' | '7+' | '13+') || '5+';
    const page = parseInt(req.query.page as string) || 1;

    if (!['5+', '7+', '13+'].includes(age)) {
      return res.status(400).json({ error: 'Invalid age parameter' });
    }

    // Check cache
    const cacheKey = CACHE_KEYS.AGE_FILTERED_MOVIES(age);
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const movies = await tmdbService.getMoviesByAge(age, page);

    // Cache for 1 hour
    cacheService.set(cacheKey, movies, 3600);

    res.json(movies);
  } catch (error) {
    next(error);
  }
});

/**
 * Search movies
 * GET /api/tmdb/search?q=toy%20story&page=1
 */
router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = req.query.q as string;
    const page = parseInt(req.query.page as string) || 1;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    // Check cache
    const cacheKey = CACHE_KEYS.SEARCH_RESULTS(query);
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const results = await tmdbService.searchMovies(query, page);

    // Cache for 30 minutes
    cacheService.set(cacheKey, results, 1800);

    res.json(results);
  } catch (error) {
    next(error);
  }
});

/**
 * Get movie details
 * GET /api/tmdb/movie/:id
 */
router.get('/movie/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movieId = parseInt(req.params.id);

    if (!movieId) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    // Check cache
    const cacheKey = CACHE_KEYS.MOVIE_DETAIL(movieId);
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const movie = await tmdbService.getMovieDetails(movieId);

    // Cache for 2 hours
    cacheService.set(cacheKey, movie, 7200);

    res.json(movie);
  } catch (error) {
    next(error);
  }
});

/**
 * Get movie recommendations
 * GET /api/tmdb/recommendations/:id?count=10
 */
router.get('/recommendations/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movieId = parseInt(req.params.id);

    if (!movieId) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    // Check cache
    const cacheKey = CACHE_KEYS.MOVIE_RECOMMENDATIONS(movieId);
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const recommendations = await tmdbService.getRecommendations(movieId);

    // Cache for 2 hours
    cacheService.set(cacheKey, recommendations, 7200);

    res.json(recommendations);
  } catch (error) {
    next(error);
  }
});

/**
 * Get trending movies
 * GET /api/tmdb/trending?timeWindow=week
 */
router.get('/trending', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const timeWindow = (req.query.timeWindow as string) || 'week';

    // Check cache
    const cacheKey = CACHE_KEYS.TRENDING_MOVIES;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const trending = await tmdbService.getTrendingMovies(timeWindow);

    // Cache for 6 hours
    cacheService.set(cacheKey, trending, 21600);

    res.json(trending);
  } catch (error) {
    next(error);
  }
});

export default router;
