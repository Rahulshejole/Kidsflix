import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ═══════════════════════════════════════════════
// DEBOUNCE
// ═══════════════════════════════════════════════

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// ═══════════════════════════════════════════════
// HINDI DUBBED DETECTION
// ═══════════════════════════════════════════════

export const isHindiDubbed = (movie: {
  original_language?: string;
  title?: string;
  overview?: string;
}): boolean => {
  // If original language is Hindi, it's not dubbed
  if (movie.original_language === "hi") return false;

  // Check if title or overview contains Hindi/Dubbed indicators
  const text = `${movie.title} ${movie.overview}`.toLowerCase();
  return (
    text.includes("hindi dubbed") ||
    text.includes("hindi dub") ||
    text.includes("dubbed in hindi") ||
    text.includes("हिन्दी")
  );
};

// ═══════════════════════════════════════════════
// WATCHLIST MANAGEMENT (localStorage)
// ═══════════════════════════════════════════════

export const getWatchlist = (): number[] => {
  try {
    const stored = localStorage.getItem("kidsflix_watchlist");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error reading watchlist:", error);
    return [];
  }
};

export const addToWatchlist = (movieId: number): void => {
  try {
    const watchlist = getWatchlist();
    if (!watchlist.includes(movieId)) {
      watchlist.push(movieId);
      localStorage.setItem("kidsflix_watchlist", JSON.stringify(watchlist));
    }
  } catch (error) {
    console.error("Error adding to watchlist:", error);
  }
};

export const removeFromWatchlist = (movieId: number): void => {
  try {
    const watchlist = getWatchlist();
    const filtered = watchlist.filter((id) => id !== movieId);
    localStorage.setItem("kidsflix_watchlist", JSON.stringify(filtered));
  } catch (error) {
    console.error("Error removing from watchlist:", error);
  }
};

export const isInWatchlist = (movieId: number): boolean => {
  return getWatchlist().includes(movieId);
};

// ═══════════════════════════════════════════════
// AGE RATING DETECTION
// ═══════════════════════════════════════════════

export const getAgeRating = (movie: {
  genres?: { id: number }[];
  keywords?: { id: number; name: string }[];
}): string => {
  const ANIMATION_ID = 16;
  const FAMILY_ID = 10751;

  const genres = movie.genres?.map((g) => g.id) || [];
  const keywordNames =
    movie.keywords?.map((k) => k.name.toLowerCase()) || [];

  // 5+ : Pure animation/family
  if (genres.includes(ANIMATION_ID) && genres.includes(FAMILY_ID)) {
    return "5+";
  }

  // 7+ : Adventure, mild fantasy
  const sevenPlus = keywordNames.some((k) =>
    ["adventure", "fantasy", "magical", "wonder"].includes(k)
  );
  if (sevenPlus && genres.includes(FAMILY_ID)) {
    return "7+";
  }

  // Default to kids-safe
  return "13+";
};
