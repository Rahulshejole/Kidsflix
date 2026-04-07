import NodeCache from 'node-cache';

/**
 * Simple in-memory cache for TMDB API responses
 * Can be replaced with Redis for production
 */
class CacheService {
  private cache: NodeCache;

  constructor(stdTTL: number = 3600) {
    // 1 hour TTL by default
    this.cache = new NodeCache({ stdTTL, checkperiod: 600 });
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, value: T, ttl?: number): boolean {
    return ttl ? this.cache.set(key, value, ttl) : this.cache.set(key, value);
  }

  /**
   * Delete value from cache
   */
  del(key: string): number {
    return this.cache.del(key);
  }

  /**
   * Clear all cache
   */
  flush(): void {
    this.cache.flushAll();
  }

  /**
   * Get cache stats
   */
  getStats() {
    return this.cache.getStats();
  }
}

// Create and export singleton instance
export const cacheService = new CacheService(3600); // 1 hour TTL

// Cache key generators
export const CACHE_KEYS = {
  MOVIES: (query: string) => `movies:${query}`,
  MOVIE_DETAIL: (id: number) => `movie:${id}`,
  MOVIE_RECOMMENDATIONS: (id: number) => `recommendations:${id}`,
  AGE_FILTERED_MOVIES: (age: string) => `age_movies:${age}`,
  SEARCH_RESULTS: (query: string) => `search:${query}`,
  TRENDING_MOVIES: 'trending:movies',
  KIDS_MOVIES: 'kids:movies',
};
