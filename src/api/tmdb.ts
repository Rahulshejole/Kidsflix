const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const BASE_URL = "https://api.themoviedb.org/3";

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

const buildUrl = (
  path: string,
  params: Record<string, string | number | boolean | undefined> = {}
) => {
  const url = new URL(`${BASE_URL}${path}`);

  if (API_KEY) {
    url.searchParams.set("api_key", API_KEY);
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
};

async function fetchJson<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  fallback: T
): Promise<T> {
  if (!API_KEY) {
    console.warn("VITE_TMDB_API_KEY is missing. Returning fallback data.");
    return fallback;
  }

  try {
    const res = await fetch(buildUrl(path, params));
    if (!res.ok) {
      throw new Error(`TMDB request failed: ${res.status} ${res.statusText}`);
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error("TMDB fetch error:", error);
    return fallback;
  }
}

const normalizeList = <T>(
  payload: TmdbListResponse<T> | null | undefined
): T[] => (Array.isArray(payload?.results) ? payload!.results! : []);

export const imageUrl = (
  path?: string | null,
  size: "w300" | "w500" | "w780" | "w1280" = "w500"
) => {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : "";
};

export const getIndianKidsMovies = async (
  page = 1
): Promise<TmdbMovie[]> => {
  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(
    "/discover/movie",
    {
      with_genres: "16,10751",
      with_original_language: "hi",
      sort_by: "popularity.desc",
      include_adult: false,
      include_video: false,
      page,
    },
    { results: [] }
  );

  return normalizeList(data);
};

export const getMoviesByAge = async (
  age: "5+" | "7+" | "13+"
): Promise<TmdbMovie[]> => {
  const genreMap: Record<typeof age, string> = {
    "5+": "16,10751",
    "7+": "16,10751,12",
    "13+": "16,10751,12,14,878",
  };

  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(
    "/discover/movie",
    {
      with_genres: genreMap[age],
      sort_by: "popularity.desc",
      include_adult: false,
      include_video: false,
      page: 1,
    },
    { results: [] }
  );

  return normalizeList(data);
};

export const searchKidsMovies = async (query: string): Promise<TmdbMovie[]> => {
  if (!query.trim()) return [];

  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(
    "/search/movie",
    {
      query,
      include_adult: false,
      page: 1,
    },
    { results: [] }
  );

  return normalizeList(data);
};

export const getMovieDetailsTMDB = async (
  id: string
): Promise<TmdbMovie | null> => {
  if (!id) return null;

  return await fetchJson<TmdbMovie>(`/movie/${id}`, {}, null as unknown as TmdbMovie | null);
};

export const getMovieTrailerTMDB = async (
  id: string
): Promise<TmdbVideo | null> => {
  if (!id) return null;

  const data = await fetchJson<TmdbListResponse<TmdbVideo>>(
    `/movie/${id}/videos`,
    {},
    { results: [] }
  );

  const videos = normalizeList(data);

  const trailer =
    videos.find(
      (video) =>
        video.site?.toLowerCase() === "youtube" &&
        ["trailer", "teaser", "clip"].includes(video.type?.toLowerCase())
    ) ?? null;

  return trailer;
};

export const getMovieReviewsTMDB = async (id: string): Promise<TmdbReview[]> => {
  if (!id) return [];

  const data = await fetchJson<TmdbListResponse<TmdbReview>>(
    `/movie/${id}/reviews`,
    {},
    { results: [] }
  );

  return normalizeList(data);
};

export const getMovieRecommendations = async (
  id: string
): Promise<TmdbMovie[]> => {
  if (!id) return [];

  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(
    `/movie/${id}/recommendations`,
    {},
    { results: [] }
  );

  return normalizeList(data);
};

export const getMoviesByIds = async (ids: string[]): Promise<TmdbMovie[]> => {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));

  const results = await Promise.allSettled(
    uniqueIds.map((movieId) => getMovieDetailsTMDB(movieId))
  );

  return results
    .filter(
      (item): item is PromiseFulfilledResult<TmdbMovie | null> =>
        item.status === "fulfilled"
    )
    .map((item) => item.value)
    .filter((movie): movie is TmdbMovie => Boolean(movie && movie.id));
};

export const getTrendingMovies = async (
  timeWindow: "day" | "week" = "week"
): Promise<TmdbMovie[]> => {
  const data = await fetchJson<TmdbListResponse<TmdbMovie>>(
    `/trending/movie/${timeWindow}`,
    {},
    { results: [] }
  );

  return normalizeList(data);
};