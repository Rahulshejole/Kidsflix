const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

// 🇮🇳 Strict Kids Filtering - Hindi + Animation + Family + India Certification
export const getIndianKidsMovies = async () => {
  const params = new URLSearchParams({
    api_key: API_KEY,
    with_original_language: "hi",
    with_genres: "16,10751", // Animation (16) + Family (10751)
    certification_country: "IN",
    "certification.lte": "U", // U certificate = unrestricted public exhibition
    sort_by: "popularity.desc",
    page: "1",
  });

  try {
    const res = await fetch(`${BASE_URL}/discover/movie?${params.toString()}`);
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching Indian kids movies:", error);
    return [];
  }
};

// 🔍 Search
export const searchMoviesTMDB = async (query: string) => {
  try {
    const res = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`
    );
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
};

// 🎬 Movie Details with credits and runtime
export const getMovieDetailsTMDB = async (id: string) => {
  try {
    const res = await fetch(
      `${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=credits`
    );
    return res.json();
  } catch (error) {
    console.error("Error fetching movie details:", error);
    return null;
  }
};

// 🎥 Get Movie Trailer from TMDB with strict accuracy
export const getMovieTrailerTMDB = async (id: string) => {
  try {
    const res = await fetch(
      `${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`
    );
    const data = await res.json();

    if (!data.results?.length) return null;

    // Priority 1: Official trailer with "Official Trailer" in name
    let trailer = data.results.find(
      (v: any) =>
        v.type === "Trailer" &&
        v.site === "YouTube" &&
        v.official === true &&
        v.name.toLowerCase().includes("official trailer")
    );

    if (trailer) return trailer;

    // Priority 2: Any official YouTube trailer
    trailer = data.results.find(
      (v: any) =>
        v.type === "Trailer" &&
        v.site === "YouTube" &&
        v.official === true
    );

    if (trailer) return trailer;

    // Priority 3: Any YouTube trailer (not marked official)
    trailer = data.results.find(
      (v: any) =>
        v.type === "Trailer" &&
        v.site === "YouTube"
    );

    return trailer || null;
  } catch (error) {
    console.error("Error fetching trailer:", error);
    return null;
  }
};

// ⭐ Get Movie Reviews from TMDB (max 5)
export const getMovieReviewsTMDB = async (id: string) => {
  try {
    const res = await fetch(
      `${BASE_URL}/movie/${id}/reviews?api_key=${API_KEY}&page=1`
    );
    const data = await res.json();
    return (data.results || []).slice(0, 5); // Limit to 5 reviews
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
};

// ═══════════════════════════════════════════════
// 🔍 LIVE SEARCH WITH KIDS FILTER
// ═══════════════════════════════════════════════

export const searchKidsMovies = async (query: string) => {
  if (!query.trim()) return [];
  
  try {
    const res = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`
    );
    const data = await res.json();
    return (data.results || []).slice(0, 5); // Top 5 results
  } catch (error) {
    console.error("Error searching kids movies:", error);
    return [];
  }
};

// ═══════════════════════════════════════════════
// 🎬 RECOMMENDATIONS (Similar Movies)
// ═══════════════════════════════════════════════

export const getMovieRecommendations = async (movieId: string) => {
  try {
    const res = await fetch(
      `${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}&page=1`
    );
    const data = await res.json();
    return (data.results || []).slice(0, 6); // 6 recommendations
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return [];
  }
};

// ═════════════════════════════════════════════════════════════
// 👶 AGE-BASED FILTERING (5+, 7+, 13+)
// ═════════════════════════════════════════════════════════════

export const getMoviesByAge = async (ageRange: "5+" | "7+" | "13+") => {
  let genres = "16,10751"; // Default: Animation + Family
  const query = "with_original_language=hi";

  if (ageRange === "5+") {
    // Pure kids: Animation + Family
    genres = "16,10751";
  } else if (ageRange === "7+") {
    // Kids + mild adventure
    genres = "16,10751,12"; // Add Adventure
  } else if (ageRange === "13+") {
    // Broader kids-safe
    genres = "16,10751,12,14"; // Adventure + Fantasy
  }

  const params = new URLSearchParams({
    api_key: API_KEY,
    with_original_language: "hi",
    with_genres: genres,
    certification_country: "IN",
    "certification.lte": "U",
    sort_by: "popularity.desc",
    page: "1",
  });

  try {
    const res = await fetch(`${BASE_URL}/discover/movie?${params.toString()}`);
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error(`Error fetching ${ageRange} movies:`, error);
    return [];
  }
};

// ═════════════════════════════════════════════════════════════
// 📺 GET MULTIPLE MOVIES BY IDS (For Watchlist)
// ═════════════════════════════════════════════════════════════

export const getMoviesByIds = async (ids: number[]) => {
  if (!ids.length) return [];
  
  try {
    const movies = await Promise.all(
      ids.map((id) =>
        fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`)
          .then((res) => res.json())
          .catch(() => null)
      )
    );
    return movies.filter((m) => m !== null && m.title);
  } catch (error) {
    console.error("Error fetching multiple movies:", error);
    return [];
  }
};