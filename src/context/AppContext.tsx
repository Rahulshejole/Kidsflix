import React, { createContext, useContext, useState, useMemo } from "react";
import { movies, Movie } from "@/data/movies";

interface AppContextType {
  parentMode: boolean;
  setParentMode: (v: boolean) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  filters: {
    ageGroup: string[];
    language: string[];
    genre: string[];
  };
  setFilters: React.Dispatch<React.SetStateAction<AppContextType["filters"]>>;
  filteredMovies: Movie[];
  watchlist: number[];
  toggleWatchlist: (id: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [parentMode, setParentMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<AppContextType["filters"]>({
    ageGroup: [],
    language: [],
    genre: [],
  });
  const [watchlist, setWatchlist] = useState<number[]>([]);

  const toggleWatchlist = (id: number) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredMovies = useMemo(() => {
    let result = [...movies];

    if (parentMode) {
      result = result.filter((m) => m.isEducational && (m.ageRating === "5+" || m.ageRating === "7+"));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.genre.some((g) => g.toLowerCase().includes(q)) ||
          m.tag.toLowerCase().includes(q)
      );
    }

    if (filters.ageGroup.length > 0) {
      result = result.filter((m) => filters.ageGroup.includes(m.ageRating));
    }

    if (filters.language.length > 0) {
      result = result.filter((m) => {
        if (filters.language.includes("Hindi Dubbed") && m.hindiDubbed) return true;
        if (filters.language.includes(m.language)) return true;
        return false;
      });
    }

    if (filters.genre.length > 0) {
      result = result.filter((m) =>
        m.genre.some((g) => filters.genre.includes(g))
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
