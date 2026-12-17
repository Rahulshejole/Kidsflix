import NodeCache from "node-cache";

/**
 * Simple in-memory cache for TMDB API responses.
 * Replace with Redis for production if needed.
 */
class CacheService {
  private cache: NodeCache;

  constructor(stdTTL: number = 3600) {
    this.cache = new NodeCache({ stdTTL, checkperiod: 600 });
  }

  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  set<T>(key: string, value: T, ttl?: number): boolean {
    if (this.cache.getStats().keys >= 2000) return false;
    return ttl ? this.cache.set(key, value, ttl) : this.cache.set(key, value);
  }

  del(key: string): number {
    return this.cache.del(key);
  }

  flush(): void {
    this.cache.flushAll();
  }

  getStats() {
    return this.cache.getStats();
  }
}

export const cacheService = new CacheService(3600);

const normalizeQuery = (query: string) =>
  query.trim().toLowerCase().replace(/\s+/g, " ");

export const CACHE_KEYS = {
  MOVIES: (query: string) => `movies:${normalizeQuery(query)}`,
  MOVIE_DETAIL: (id: number) => `movie:${id}`,
  MOVIE_RECOMMENDATIONS: (id: number, count: number = 6) =>
    `recommendations:${id}:count:${count}`,
  AGE_FILTERED_MOVIES: (age: string, page: number = 1) =>
    `age_movies:${age}:page:${page}`,
  SEARCH_RESULTS: (query: string, page: number = 1) =>
    `search:${normalizeQuery(query)}:page:${page}`,
  TRENDING_MOVIES: (timeWindow: "day" | "week" = "week") =>
    `trending:movies:${timeWindow}`,
  KIDS_MOVIES: (page: number = 1) => `kids:movies:page:${page}`,
};