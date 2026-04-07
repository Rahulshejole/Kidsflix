import { TMDBMovie, TMDBMovieDetail } from './tmdb';

export interface RecommendationResult extends TMDBMovie {
  score: number;
}

class RecommendationEngine {
  /**
   * Calculate recommendation score based on:
   * - Genre match with user watchlist
   * - Rating similarity
   * - Popularity
   */
  private calculateScore(
    movie: TMDBMovie,
    watchlistMovies: TMDBMovieDetail[],
    allAvailableMovies: TMDBMovie[]
  ): number {
    let score = 0;

    // 1. Genre matching (40% weight)
    const watchlistGenres = new Set<number>();
    watchlistMovies.forEach((m) => {
      if (m.genre_ids) {
        m.genre_ids.forEach((g) => watchlistGenres.add(g));
      }
    });

    if (movie.genre_ids) {
      const matchingGenres = movie.genre_ids.filter((g) => watchlistGenres.has(g)).length;
      const genreScore = movie.genre_ids.length > 0 
        ? (matchingGenres / movie.genre_ids.length) * 40 
        : 10;
      score += genreScore;
    }

    // 2. Rating similarity (30% weight)
    const avgWatchlistRating =
      watchlistMovies.reduce((sum, m) => sum + m.vote_average, 0) / watchlistMovies.length || 0;
    const ratingDiff = Math.abs(movie.vote_average - avgWatchlistRating);
    const ratingScore = Math.max(0, 30 - ratingDiff * 3);
    score += ratingScore;

    // 3. Popularity (20% weight)
    const maxVotes = Math.max(...allAvailableMovies.map((m) => m.vote_count), 1000);
    const popularityScore = (movie.vote_count / maxVotes) * 20;
    score += popularityScore;

    // 4. Vote average bonus (10% weight)
    const voteBonus = (movie.vote_average / 10) * 10;
    score += voteBonus;

    return score;
  }

  /**
   * Get personalized recommendations based on user watchlist
   */
  recommend(
    availableMovies: TMDBMovie[],
    watchlistMovies: TMDBMovieDetail[],
    count: number = 10
  ): RecommendationResult[] {
    if (watchlistMovies.length === 0) {
      // No watchlist - return top-rated movies
      return availableMovies
        .sort((a, b) => b.vote_average - a.vote_average)
        .slice(0, count)
        .map((m) => ({
          ...m,
          score: m.vote_average,
        }));
    }

    // Calculate scores for each movie
    const recommendedMovies = availableMovies
      .filter(
        (m) =>
          !watchlistMovies.some(
            (w) => w.id === m.id || m.title.toLowerCase() === w.title.toLowerCase()
          )
      )
      .map((m) => ({
        ...m,
        score: this.calculateScore(m, watchlistMovies, availableMovies),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);

    return recommendedMovies;
  }

  /**
   * Get similar movies based on genres and rating
   */
  findSimilar(
    movie: TMDBMovieDetail,
    candidates: TMDBMovie[],
    count: number = 6
  ): RecommendationResult[] {
    return candidates
      .filter((m) => m.id !== movie.id)
      .map((m) => ({
        ...m,
        score: this.calculateScore(m, [movie], candidates),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }
}

// Create and export singleton instance
export const recommendationEngine = new RecommendationEngine();
