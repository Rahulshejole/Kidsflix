import axios, { type AxiosInstance } from "axios";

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
  private readonly client: AxiosInstance;
  private readonly apiKey: string;
  private readonly baseURL = "https://api.themoviedb.org/3";

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || "";

    if (!this.apiKey) {
      console.warn(
        "TMDB API key is missing. Set TMDB_API_KEY in the backend environment."
      );
    }

    this.client = axios.create({
      baseURL: this.baseURL,
    });
  }

  private withApiKey(params: TMDBParams = {}): TMDBParams {
    if (!this.apiKey) return params;
    return {
      ...params,
      api_key: this.apiKey,
    };
  }

  private async request<T>(path: string, params: TMDBParams = {}): Promise<T> {
    const response = await this.client.get<T>(path, {
      params: this.withApiKey(params),
    });

    return response.data;
  }

  async getIndianKidsMovies(page = 1): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>("/discover/movie", {
      with_original_language: "hi",
      with_genres: "16,10751",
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
    return this.request<TMDBMovieDetail>(`/movie/${id}`, {
      append_to_response: "videos,reviews,recommendations",
    });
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
      genreIds = "16,10751,12,14";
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