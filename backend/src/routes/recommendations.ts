import { Router, Request, Response, NextFunction } from 'express';
import { tmdbService } from '../services/tmdb';
import { recommendationEngine } from '../services/recommendations';
import { cacheService, CACHE_KEYS } from '../services/cache';

const router = Router();

/**
 * Get AI recommendations based on watchlist
 * POST /api/recommendations/personalized
 * Body: { watchlistIds: [1, 2, 3], availableMovieIds: [4, 5, 6, ...], count: 10 }
 */
router.post('/personalized', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { watchlistIds = [], availableMovieIds = [], count = 10 } = req.body;

    if (!Array.isArray(watchlistIds) || !Array.isArray(availableMovieIds)) {
      return res
        .status(400)
        .json({ error: 'watchlistIds and availableMovieIds must be arrays' });
    }

    // Fetch movie details
    const watchlistMovies = await Promise.all(
      watchlistIds.slice(0, 10).map((id: number) => tmdbService.getMovieDetails(id))
    );

    const availableMovies = await Promise.all(
      availableMovieIds.slice(0, 50).map((id: number) => tmdbService.getMovieDetails(id))
    );

    // Generate recommendations
    const recommendations = recommendationEngine.recommend(
      availableMovies,
      watchlistMovies,
      count
    );

    res.json({
      recommendations,
      meta: {
        watchlistSize: watchlistIds.length,
        candidateCount: availableMovieIds.length,
        recommendationCount: recommendations.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get similar movies (similar to a specific movie)
 * GET /api/recommendations/similar/:movieId?count=6
 */
router.get('/similar/:movieId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const count = parseInt(req.query.count as string) || 6;

    if (!movieId) {
      return res.status(400).json({ error: 'Invalid movie ID' });
    }

    // Get the movie
    const movie = await tmdbService.getMovieDetails(movieId);

    // Get similar movies from TMDB
    const similars = await tmdbService.getRecommendations(movieId);

    // Apply recommendation engine scoring
    const scoredSimilar = recommendationEngine.findSimilar(
      movie,
      similars.results,
      count
    );

    res.json({
      baseMovie: {
        id: movie.id,
        title: movie.title,
      },
      similar: scoredSimilar,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Batch recommendations
 * GET /api/recommendations/batch?ids=1,2,3&count=5
 */
router.get('/batch', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ids = (req.query.ids as string)?.split(',').map((id) => parseInt(id)) || [];
    const count = parseInt(req.query.count as string) || 5;

    if (ids.length === 0) {
      return res.status(400).json({ error: 'At least one movie ID is required' });
    }

    const recommendations = await Promise.all(
      ids.map(async (movieId) => {
        const movie = await tmdbService.getMovieDetails(movieId);
        const similars = await tmdbService.getRecommendations(movieId);

        const scoredSimilar = recommendationEngine.findSimilar(
          movie,
          similars.results,
          count
        );

        return {
          movieId,
          title: movie.title,
          recommendations: scoredSimilar,
        };
      })
    );

    res.json({ recommendations });
  } catch (error) {
    next(error);
  }
});

export default router;
