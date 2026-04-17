import { Router, Request, Response, NextFunction } from "express";
import { tmdbService } from "../services/tmdb";
import { cacheService, CACHE_KEYS } from "../services/cache";

const router = Router();

router.get("/kids-movies", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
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
    const page = Math.max(1, Number(req.query.page) || 1);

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
    const query = (req.query.q as string) || "";
    const page = Math.max(1, Number(req.query.page) || 1);

    if (!query.trim()) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const cacheKey = CACHE_KEYS.SEARCH_RESULTS(query, page);
    const cached = cacheService.get(cacheKey);

    if (cached !== undefined) {
      return res.json(cached);
    }

    const results = await tmdbService.searchMovies(query, page);
    cacheService.set(cacheKey, results, 1800);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

router.get("/movie/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movieId = Number(req.params.id);

    if (!Number.isFinite(movieId) || movieId <= 0) {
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
      const count = Math.max(1, Number(req.query.count) || 6);

      if (!Number.isFinite(movieId) || movieId <= 0) {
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
        results: (recommendations.results ?? []).slice(0, count),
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