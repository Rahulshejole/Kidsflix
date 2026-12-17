import { Router, Request, Response, NextFunction } from "express";
import { tmdbService } from "../services/tmdb";
import { cacheService, CACHE_KEYS } from "../services/cache";

const router = Router();

function parsePage(value: unknown): number | null {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^\d{1,3}$/.test(value)) return null;
  const page = Number(value);
  return page >= 1 && page <= 500 ? page : null;
}

router.get("/kids-movies", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parsePage(req.query.page);
    if (page === null) return res.status(400).json({ error: "Invalid page parameter" });
    const cacheKey = CACHE_KEYS.KIDS_MOVIES(page);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const movies = await tmdbService.getIndianKidsMovies(page);
    cacheService.set(cacheKey, movies, 3600);
    res.json(movies);
  } catch (error) {
    next(error);
  }
});

router.get("/movies-by-age", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const age = (req.query.age as string) || "5+";
    const page = parsePage(req.query.page);
    if (page === null) return res.status(400).json({ error: "Invalid page parameter" });

    if (!["5+", "7+", "13+"].includes(age)) {
      return res.status(400).json({ error: "Invalid age parameter" });
    }

    const cacheKey = CACHE_KEYS.AGE_FILTERED_MOVIES(age, page);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const movies = await tmdbService.getMoviesByAge(age, page);
    cacheService.set(cacheKey, movies, 3600);
    res.json(movies);
  } catch (error) {
    next(error);
  }
});

router.get("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const page = parsePage(req.query.page);
    if (page === null) return res.status(400).json({ error: "Invalid page parameter" });

    if (!query || query.length > 120) {
      return res.status(400).json({ error: "Search query must contain 1 to 120 characters" });
    }

    const cacheKey = CACHE_KEYS.SEARCH_RESULTS(query, page);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const movies = await tmdbService.searchMovies(query, page);
    const results = {
      ...movies,
      results: movies.results.filter((movie) => !movie.adult && movie.genre_ids?.includes(10751)),
    };
    cacheService.set(cacheKey, results, 1800);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

router.get("/movie/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movieId = Number(req.params.id);

    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const cacheKey = CACHE_KEYS.MOVIE_DETAIL(movieId);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const movie = await tmdbService.getMovieDetails(movieId);
    cacheService.set(cacheKey, movie, 7200);
    res.json(movie);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/recommendations/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const movieId = Number(req.params.id);
      const count = Math.min(20, Math.max(1, Math.floor(Number(req.query.count) || 6)));

      if (!Number.isSafeInteger(movieId) || movieId <= 0) {
        return res.status(400).json({ error: "Invalid movie ID" });
      }

      const cacheKey = CACHE_KEYS.MOVIE_RECOMMENDATIONS(movieId, count);
      const cached = cacheService.get(cacheKey);

      if (cached !== undefined) {
        return res.json(cached);
      }

      const recommendations = await tmdbService.getRecommendations(movieId);
      const limited = {
        ...recommendations,
        results: (recommendations.results ?? [])
          .filter((movie) => !movie.adult && movie.genre_ids?.includes(10751))
          .slice(0, count),
      };

      cacheService.set(cacheKey, limited, 7200);
      res.json(limited);
    } catch (error) {
      next(error);
    }
  }
);

router.get("/trending", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const timeWindow =
      req.query.timeWindow === "day" ? "day" : ("week" as const);

    const cacheKey = CACHE_KEYS.TRENDING_MOVIES(timeWindow);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const trending = await tmdbService.getTrendingMovies(timeWindow);
    cacheService.set(cacheKey, trending, 21600);
    res.json(trending);
  } catch (error) {
    next(error);
  }
});

export default router;