import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Loader } from "lucide-react";
import { searchKidsMovies } from "@/api/tmdb";
import { debounce } from "@/lib/utils";

interface SearchResult {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
}

const LiveSearchDropdown = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced search function
  const performSearch = debounce(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await searchKidsMovies(searchQuery);
      setResults(data);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, 300);

  const handleSearch = (value: string) => {
    setQuery(value);
    setIsOpen(true);
    performSearch(value);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative w-full md:w-80 lg:w-96">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search kids movies..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
        />

        {/* Loading indicator */}
        {loading && (
          <Loader className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-500 animate-spin" />
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && (query.trim() || results.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl max-h-96 overflow-y-auto z-50">
          {results.length > 0 ? (
            <div className="py-2">
              {results.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movie/${movie.id}`}
                  onClick={handleResultClick}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-slate-700 transition-colors group"
                >
                  {/* Poster Thumbnail */}
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                      alt={movie.title}
                      className="h-12 w-8 rounded object-cover"
                    />
                  ) : (
                    <div className="h-12 w-8 rounded bg-slate-600 flex items-center justify-center">
                      <span className="text-xs text-slate-400">No Image</span>
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate group-hover:text-blue-300 transition-colors">
                      {movie.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-400">★ {movie.vote_average.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <span className="text-slate-500 group-hover:text-blue-300 transition-colors">→</span>
                </Link>
              ))}
            </div>
          ) : loading ? (
            <div className="px-4 py-8 text-center">
              <Loader className="h-5 w-5 text-blue-500 animate-spin mx-auto mb-2" />
              <p className="text-sm text-slate-400">Searching...</p>
            </div>
          ) : query.trim() ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-slate-400">
                No movies found for "{query}"
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default LiveSearchDropdown;
