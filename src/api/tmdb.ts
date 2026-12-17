import { BACKEND_BASE_URL } from "./backend";

export interface TmdbMovie {
  id: number;
  title: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  runtime?: number;
  genres?: { id: number; name: string }[];
  tagline?: string;
  original_language?: string;
  adult?: boolean;
}

export interface TmdbVideo {
  id: string;
  key: string;
  site: string;
  type: string;
  name: string;
  official?: boolean;
}

export interface TmdbReview {
  id: string;
  author: string;
  content: string;
  author_details?: {
    rating?: number;
    username?: string;
    avatar_path?: string | null;
  };
}

type TmdbListResponse<T> = {
  results?: T[];
};

export const imageUrl = (
  path?: string | null,
  size: "w300" | "w500" | "w780" | "w1280" = "w500"
) => {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : "";
};

type TmdbMovieDetail = TmdbMovie & {
  videos?: TmdbListResponse<TmdbVideo>;
  reviews?: TmdbListResponse<TmdbReview>;
};

async function fetchJson<T>(
  path: string,
  params: Record<string, string | number> = {},
  signal = AbortSignal.timeout(12_000)
): Promise<T> {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  );
  const response = await fetch(`${BACKEND_BASE_URL}/tmdb${path}?${query}`, { signal });

  if (!response.ok) {
    throw new MovieApiError(response.status);
  }

  return response.json() as Promise<T>;
}

export class MovieApiError extends Error {
  constructor(readonly status: number) {
    super("Movie API request failed");
  }
}

async function getMovies(path: string, params = {}, signal?: AbortSignal) {
  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(path, params, signal);
  return data.results ?? [];
}

export const getIndianKidsMovies = (page = 1) =>
  getMovies("/kids-movies", { page });

export const getMoviesByAge = (age: "5+" | "7+" | "13+") =>
  getMovies("/movies-by-age", { age });

export const searchKidsMovies = (query: string, signal?: AbortSignal) =>
  query.trim() ? getMovies("/search", { q: query.trim() }, signal) : Promise.resolve([]);

export const getMovieDetailsTMDB = (id: string) =>
  fetchJson<TmdbMovieDetail>(`/movie/${encodeURIComponent(id)}`);

export function getMovieTrailerTMDB(movie: TmdbMovieDetail): TmdbVideo | null {
  const trailers = movie.videos?.results?.filter(
    (video) => video.site === "YouTube" && video.type === "Trailer" &&
      /^[A-Za-z0-9_-]{11}$/.test(video.key)
  ) ?? [];
  return trailers.find((video) => video.official) ?? trailers[0] ?? null;
}

export const getMovieReviewsTMDB = (movie: TmdbMovieDetail) =>
  movie.reviews?.results ?? [];

export const getMovieRecommendations = (id: string) =>
  getMovies(`/recommendations/${encodeURIComponent(id)}`);

export const getMoviesByIds = async (ids: string[]): Promise<TmdbMovie[]> => {
  const results = await Promise.allSettled(
    Array.from(new Set(ids.filter(Boolean))).map(getMovieDetailsTMDB)
  );
  const movies = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  if (!movies.length && results.some((result) => result.status === "rejected")) {
    throw new Error("Saved movie details could not be loaded");
  }
  return movies;
};

export const getTrendingMovies = (timeWindow: "day" | "week" = "week") =>
  getMovies("/trending", { timeWindow });
