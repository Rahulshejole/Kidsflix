import { Router, Request, Response, NextFunction } from "express";
import {
  tmdbService,
  type TMDBMovie,
  type TMDBMovieDetail,
} from "../services/tmdb";
import { recommendationEngine } from "../services/recommendations";

const router = Router();

const fulfilledValues = <T>(results: PromiseSettledResult<T>[]) =>
  results
    .filter((result): result is PromiseFulfilledResult<T> => result.status === "fulfilled")
    .map((result) => result.value);

router.post(
  "/personalized",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const watchlistIds = Array.isArray(req.body.watchlistIds)
        ? req.body.watchlistIds
        : [];
      const availableMovieIds = Array.isArray(req.body.availableMovieIds)
        ? req.body.availableMovieIds
        : [];
      const count = Math.max(1, Number(req.body.count) || 10);

      const watchlistFetch = await Promise.allSettled(
        watchlistIds.slice(0, 10).map((id: number) => tmdbService.getMovieDetails(Number(id)))
      );
      const availableFetch = await Promise.allSettled(
        availableMovieIds
          .slice(0, 50)
          .map((id: number) => tmdbService.getMovieDetails(Number(id)))
      );

      const watchlistMovies = fulfilledValues(watchlistFetch).filter(
        (movie): movie is TMDBMovieDetail => Boolean(movie && movie.id)
      );

      const availableMovies = fulfilledValues(availableFetch).filter(
        (movie): movie is TMDBMovie => Boolean(movie && movie.id)
      );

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
  }
);

router.get(
  "/similar/:movieId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const movieId = Number(req.params.movieId);
      const count = Math.max(1, Number(req.query.count) || 6);

      if (!Number.isSafeInteger(movieId) || movieId <= 0) {
        return res.status(400).json({ error: "Invalid movie ID" });
      }

      const movie = await tmdbService.getMovieDetails(movieId);
      if (!movie || !movie.id) {
        return res.status(404).json({ error: "Movie not found" });
      }

      const similars = await tmdbService.getRecommendations(movieId);
      const scoredSimilar = recommendationEngine.findSimilar(
        movie,
        (similars.results ?? []).filter((item) => !item.adult && item.genre_ids?.includes(10751)),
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
  }
);

router.get("/batch", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ids = typeof req.query.ids === "string" ? req.query.ids : "";
    const count = Math.max(1, Number(req.query.count) || 5);

    const movieIds = ids
      .split(",")
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isSafeInteger(id) && id > 0);
    const uniqueIds = [...new Set(movieIds)];
    if (uniqueIds.length > 10) {
      return res.status(400).json({ error: "Provide at most 10 movie IDs" });
    }

    if (movieIds.length === 0) {
      return res.status(400).json({ error: "At least one movie ID is required" });
    }

    const recommendations = await Promise.all(
      uniqueIds.map(async (movieId) => {
        try {
          const movie = await tmdbService.getMovieDetails(movieId);
          if (!movie || !movie.id) {
            return {
              movieId,
              title: "Unknown",
              recommendations: [],
            };
          }

          const similars = await tmdbService.getRecommendations(movieId);
          const scoredSimilar = recommendationEngine.findSimilar(
            movie,
            (similars.results ?? []).filter((item) => !item.adult && item.genre_ids?.includes(10751)),
            count
          );

          return {
            movieId,
            title: movie.title,
            recommendations: scoredSimilar,
          };
        } catch (error) {
          return {
            movieId,
            title: "Unknown",
            recommendations: [],
          };
        }
      })
    );

    res.json({ recommendations });
  } catch (error) {
    next(error);
  }
});

export default router;