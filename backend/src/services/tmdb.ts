import axios from "axios";

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genre_ids: number[];
  original_language: string;
}

export interface TMDBMovieDetail extends TMDBMovie {
  genres: Array<{ id: number; name: string }>;
  runtime: number;
  tagline: string;
}

export interface TMDBResponse<T> {
  results: T[];
  page: number;
  total_pages: number;
  total_results: number;
}

class TMDBService {
  private client;
  private apiKey;
  private baseURL = "https://api.themoviedb.org/3";

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY; // ✅ FIXED

    if (!this.apiKey) {
      console.error("❌ TMDB_API_KEY missing in backend .env");
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      params: {
        api_key: this.apiKey,
      },
    });
  }

  // 🎯 Indian kids movies
  async getIndianKidsMovies(page = 1) {
    const res = await this.client.get("/discover/movie", {
      params: {
        with_original_language: "hi",
        with_genres: "16,10751",
        certification_country: "IN",
        "certification.lte": "U",
        sort_by: "popularity.desc",
        page,
      },
    });
    return res.data;
  }

  // 🔍 Search
  async searchMovies(query: string, page = 1) {
    const res = await this.client.get("/search/movie", {
      params: { query, page },
    });
    return res.data;
  }

  // 🎬 Movie Details
  async getMovieDetails(id: number) {
    const res = await this.client.get(`/movie/${id}`, {
      params: {
        append_to_response: "videos,reviews,recommendations",
      },
    });
    return res.data;
  }

  // 🤖 Recommendations
  async getRecommendations(id: number) {
    const res = await this.client.get(`/movie/${id}/recommendations`);
    return res.data;
  }

  // 🔥 Trending
  async getTrending() {
    const res = await this.client.get("/trending/movie/week");
    return res.data;
  }

  // 🎥 Get movies by age group
  async getMoviesByAge(age: string, page = 1) {
    let genreIds = "16,10751"; // Animation and Family by default
    
    if (age === "5+") {
      // Very young: animation, family
      genreIds = "16,10751";
    } else if (age === "7+") {
      // Kids: animation, family, adventure
      genreIds = "16,10751,12";
    } else if (age === "13+") {
      // Teens: animation, family, adventure, fantasy
      genreIds = "16,10751,12,14";
    }

    const res = await this.client.get("/discover/movie", {
      params: {
        with_genres: genreIds,
        sort_by: "popularity.desc",
        page,
        "vote_count.gte": 100,
      },
    });
    return res.data;
  }

  // 📈 Get trending movies by time window
  async getTrendingMovies(timeWindow: string = "week") {
    const validTimeWindows = ["day", "week"];
    const window = validTimeWindows.includes(timeWindow) ? timeWindow : "week";
    
    const res = await this.client.get(`/trending/movie/${window}`);
    return res.data;
  }
}

export const tmdbService = new TMDBService();