import { APIError } from "../middleware/errorHandler";

export interface TMDBMovie {
  id: number;
  title: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  release_date?: string;
  genre_ids?: number[];
  original_language?: string;
  adult?: boolean;
}

export interface TMDBMovieDetail extends TMDBMovie {
  genres?: Array<{ id: number; name: string }>;
  runtime?: number;
  tagline?: string;
}

export interface TMDBResponse<T> {
  results: T[];
  page?: number;
  total_pages?: number;
  total_results?: number;
}

type TMDBParams = Record<string, string | number | boolean | undefined>;

class TMDBService {
  private readonly apiKey: string;
  private readonly baseURL = "https://api.themoviedb.org/3";

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY?.trim() || "";

    if (!this.apiKey) {
      console.warn(
        "TMDB API key is missing. Set TMDB_API_KEY in the backend environment."
      );
    }

  }

  private async request<T>(path: string, params: TMDBParams = {}): Promise<T> {
    if (!this.apiKey) throw new APIError(503, "Movie service is not configured");

    const url = new URL(this.baseURL + path);
    url.searchParams.set("api_key", this.apiKey);
    for (const [name, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(name, String(value));
    }

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8_000), redirect: "error" });
      if (response.status === 404) throw new APIError(404, "Movie not found");
      if (!response.ok) {
        console.warn("TMDB HTTP status", response.status);
        throw new APIError(502, "Movie service is temporarily unavailable");
      }
      return await response.json() as T;
    } catch (error) {
      if (error instanceof APIError) throw error;
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new APIError(504, "Movie service timed out");
      }
      console.warn("TMDB connection or response failed");
      throw new APIError(502, "Movie service is temporarily unavailable");
    }
  }

  async getIndianKidsMovies(page = 1): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>("/discover/movie", {
      with_original_language: "hi",
      with_genres: "16,10751",
      region: "IN",
      certification_country: "IN",
      "certification.lte": "U",
      sort_by: "popularity.desc",
      include_adult: false,
      include_video: false,
      page,
    });
  }

  async searchMovies(
    query: string,
    page = 1
  ): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>("/search/movie", {
      query,
      include_adult: false,
      page,
    });
  }

  async getMovieDetails(id: number): Promise<TMDBMovieDetail> {
    const movie = await this.request<TMDBMovieDetail>(`/movie/${id}`, {
      append_to_response: "videos,reviews,recommendations",
    });
    if (movie.adult) throw new APIError(404, "Movie not found");
    return movie;
  }

  async getRecommendations(id: number): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>(`/movie/${id}/recommendations`);
  }

  async getTrending(): Promise<TMDBResponse<TMDBMovie>> {
    return this.getTrendingMovies("week");
  }

  async getTrendingMovies(
    timeWindow: "day" | "week" = "week"
  ): Promise<TMDBResponse<TMDBMovie>> {
    const window = timeWindow === "day" ? "day" : "week";
    return this.request<TMDBResponse<TMDBMovie>>(`/trending/movie/${window}`);
  }

  async getMoviesByAge(
    age: string,
    page = 1
  ): Promise<TMDBResponse<TMDBMovie>> {
    let genreIds = "16,10751";

    if (age === "5+") {
      genreIds = "16,10751";
    } else if (age === "7+") {
      genreIds = "16,10751,12";
    } else if (age === "13+") {
      genreIds = "16,10751,12,14,878";
    }

    return this.request<TMDBResponse<TMDBMovie>>("/discover/movie", {
      with_genres: genreIds,
      sort_by: "popularity.desc",
      page,
      include_adult: false,
      "vote_count.gte": 50,
    });
  }
}

export const tmdbService = new TMDBService();