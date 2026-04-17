import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { movies, type Movie } from "@/data/movies";
import {
  addToWatchlist,
  getWatchlist,
  isInWatchlist,
  removeFromWatchlist,
} from "@/firebase/watchlist";

type Filters = {
  ageGroup: string[];
  language: string[];
  genre: string[];
};

interface AppContextType {
  parentMode: boolean;
  setParentMode: (value: boolean) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  filters: Filters;
  setFilters: Dispatch<SetStateAction<Filters>>;
  filteredMovies: Movie[];
  watchlist: number[];
  toggleWatchlist: (id: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PARENT_MODE_KEY = "kidsflix_parent_mode";
const SEARCH_QUERY_KEY = "kidsflix_search_query";

const readBoolean = (key: string, fallback = false) => {
  if (typeof window === "undefined") return fallback;
  const stored = localStorage.getItem(key);
  return stored === null ? fallback : stored === "true";
};

const readString = (key: string, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  return localStorage.getItem(key) ?? fallback;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [parentMode, setParentMode] = useState<boolean>(() =>
    readBoolean(PARENT_MODE_KEY, false)
  );
  const [searchQuery, setSearchQuery] = useState<string>(() =>
    readString(SEARCH_QUERY_KEY, "")
  );
  const [filters, setFilters] = useState<Filters>({
    ageGroup: [],
    language: [],
    genre: [],
  });
  const [watchlist, setWatchlist] = useState<number[]>(() => getWatchlist());

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(PARENT_MODE_KEY, String(parentMode));
  }, [parentMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(SEARCH_QUERY_KEY, searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const syncWatchlist = () => setWatchlist(getWatchlist());

    syncWatchlist();

    if (typeof window === "undefined") return;

    window.addEventListener("storage", syncWatchlist);
    window.addEventListener("watchlist-updated", syncWatchlist as EventListener);

    return () => {
      window.removeEventListener("storage", syncWatchlist);
      window.removeEventListener(
        "watchlist-updated",
        syncWatchlist as EventListener
      );
    };
  }, []);

  const toggleWatchlist = (id: number) => {
    if (isInWatchlist(id)) {
      removeFromWatchlist(id);
    } else {
      addToWatchlist(id);
    }

    setWatchlist(getWatchlist());
  };

  const filteredMovies = useMemo(() => {
    let result = [...movies];

    if (parentMode) {
      result = result.filter(
        (movie) =>
          movie.isEducational &&
          (movie.ageRating === "5+" || movie.ageRating === "7+")
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((movie) => {
        const haystack = [
          movie.title,
          movie.description,
          movie.shortDescription,
          movie.tag,
          movie.language,
          movie.genre.join(" "),
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      });
    }

    if (filters.ageGroup.length > 0) {
      result = result.filter((movie) =>
        filters.ageGroup.includes(movie.ageRating)
      );
    }

    if (filters.language.length > 0) {
      result = result.filter((movie) => {
        if (filters.language.includes("Hindi Dubbed") && movie.hindiDubbed)
          return true;
        return filters.language.includes(movie.language);
      });
    }

    if (filters.genre.length > 0) {
      result = result.filter((movie) =>
        movie.genre.some((genre) => filters.genre.includes(genre))
      );
    }

    return result;
  }, [parentMode, searchQuery, filters]);

  return (
    <AppContext.Provider
      value={{
        parentMode,
        setParentMode,
        searchQuery,
        setSearchQuery,
        filters,
        setFilters,
        filteredMovies,
        watchlist,
        toggleWatchlist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};