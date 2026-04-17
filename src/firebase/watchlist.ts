const STORAGE_KEY = "kidsflix_watchlist";
const WATCHLIST_UPDATED_EVENT = "watchlist-updated";

const canUseStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const emitWatchlistUpdate = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(WATCHLIST_UPDATED_EVENT));
  }
};

const extractMovieId = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (value && typeof value === "object") {
    const record = value as { movieId?: unknown; id?: unknown };
    return extractMovieId(record.movieId ?? record.id);
  }

  return null;
};

const normalizeStoredValue = (value: unknown): number[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => extractMovieId(item))
      .filter((item): item is number => item !== null);
  }

  if (value && typeof value === "object") {
    const record = value as { movies?: unknown };
    if (Array.isArray(record.movies)) {
      return record.movies
        .map((item) => extractMovieId(item))
        .filter((item): item is number => item !== null);
    }
  }

  return [];
};

const readWatchlist = (): number[] => {
  if (!canUseStorage()) return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.from(new Set(normalizeStoredValue(parsed)));
  } catch (error) {
    console.error("Error reading watchlist:", error);
    return [];
  }
};

const writeWatchlist = (ids: number[]) => {
  if (!canUseStorage()) return;

  try {
    const uniqueIds = Array.from(
      new Set(ids.filter((id) => Number.isFinite(id)))
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueIds));
    emitWatchlistUpdate();
  } catch (error) {
    console.error("Error writing watchlist:", error);
  }
};

export const getWatchlist = (): number[] => readWatchlist();

export const isInWatchlist = (movieId: number): boolean => {
  return readWatchlist().includes(movieId);
};

export const addToWatchlist = (movieId: number): void => {
  const watchlist = readWatchlist();
  if (!watchlist.includes(movieId)) {
    writeWatchlist([...watchlist, movieId]);
  }
};

export const removeFromWatchlist = (movieId: number): void => {
  const watchlist = readWatchlist().filter((id) => id !== movieId);
  writeWatchlist(watchlist);
};

export const toggleWatchlist = (movieId: number): boolean => {
  const watchlist = readWatchlist();
  const exists = watchlist.includes(movieId);

  if (exists) {
    writeWatchlist(watchlist.filter((id) => id !== movieId));
    return false;
  }

  writeWatchlist([...watchlist, movieId]);
  return true;
};

export const clearWatchlist = (): void => {
  writeWatchlist([]);
};

export const initializeUserWatchlist = async (): Promise<void> => {
  return;
};