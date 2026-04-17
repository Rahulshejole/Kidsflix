import { TMDBMovie, TMDBMovieDetail } from "./tmdb";

export interface RecommendationResult extends TMDBMovie {
  score: number;
}

class RecommendationEngine {
  private safeNumber(value: unknown, fallback = 0): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private calculateScore(
    movie: TMDBMovie,
    watchlistMovies: TMDBMovieDetail[],
    allAvailableMovies: TMDBMovie[]
  ): number {
    let score = 0;

    const movieGenres = Array.isArray(movie.genre_ids) ? movie.genre_ids : [];
    const movieVoteAverage = this.safeNumber(movie.vote_average, 0);
    const movieVoteCount = this.safeNumber(movie.vote_count, 0);

    const watchlistGenres = new Set<number>();
    watchlistMovies.forEach((m) => {
      (m.genre_ids ?? []).forEach((g) => watchlistGenres.add(g));
    });

    if (movieGenres.length > 0) {
      const matchingGenres = movieGenres.filter((g) => watchlistGenres.has(g)).length;
      score += (matchingGenres / movieGenres.length) * 40;
    } else {
      score += 10;
    }

    const watchlistRatings = watchlistMovies
      .map((m) => this.safeNumber(m.vote_average, 0))
      .filter((rating) => Number.isFinite(rating));

    const avgWatchlistRating = watchlistRatings.length
      ? watchlistRatings.reduce((sum, rating) => sum + rating, 0) / watchlistRatings.length
      : movieVoteAverage;

    const ratingDiff = Math.abs(movieVoteAverage - avgWatchlistRating);
    score += Math.max(0, 30 - ratingDiff * 3);

    const maxVotes = Math.max(
      1,
      ...allAvailableMovies.map((m) => this.safeNumber(m.vote_count, 0))
    );
    score += (movieVoteCount / maxVotes) * 20;

    score += (movieVoteAverage / 10) * 10;

    return score;
  }

  recommend(
    availableMovies: TMDBMovie[],
    watchlistMovies: TMDBMovieDetail[],
    count: number = 10
  ): RecommendationResult[] {
    if (!availableMovies.length) {
      return [];
    }

    if (watchlistMovies.length === 0) {
      return availableMovies
        .slice()
        .sort(
          (a, b) =>
            this.safeNumber(b.vote_average, 0) - this.safeNumber(a.vote_average, 0) ||
            this.safeNumber(b.vote_count, 0) - this.safeNumber(a.vote_count, 0)
        )
        .slice(0, count)
        .map((movie) => ({
          ...movie,
          score: this.safeNumber(movie.vote_average, 0),
        }));
    }

    return availableMovies
      .filter(
        (movie) =>
          !watchlistMovies.some(
            (watchlistMovie) =>
              watchlistMovie.id === movie.id ||
              watchlistMovie.title?.toLowerCase() === movie.title?.toLowerCase()
          )
      )
      .map((movie) => ({
        ...movie,
        score: this.calculateScore(movie, watchlistMovies, availableMovies),
      }))
      .sort(
        (a, b) =>
          b.score - a.score ||
          this.safeNumber(b.vote_average, 0) - this.safeNumber(a.vote_average, 0)
      )
      .slice(0, count);
  }

  findSimilar(
    movie: TMDBMovieDetail,
    candidates: TMDBMovie[],
    count: number = 6
  ): RecommendationResult[] {
    if (!movie || !candidates.length) {
      return [];
    }

    return candidates
      .filter((candidate) => candidate.id !== movie.id)
      .map((candidate) => ({
        ...candidate,
        score: this.calculateScore(candidate, [movie], candidates),
      }))
      .sort(
        (a, b) =>
          b.score - a.score ||
          this.safeNumber(b.vote_average, 0) - this.safeNumber(a.vote_average, 0)
      )
      .slice(0, count);
  }
}

export const recommendationEngine = new RecommendationEngine();