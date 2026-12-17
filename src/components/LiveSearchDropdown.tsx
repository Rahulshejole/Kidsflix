import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Loader2 } from "lucide-react";
import { searchKidsMovies, TmdbMovie } from "@/api/tmdb";
import { getPosterUrl } from "@/lib/utils";

const LiveSearchDropdown = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = query.trim();
    setResults([]);
    setError(false);
    setLoading(Boolean(term));
    if (!term) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const data = await searchKidsMovies(term, AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]));
        if (!controller.signal.aborted) setResults(data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const reset = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative w-full md:w-80 lg:w-96">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search kids movies..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          aria-label="Search kids movies"
          maxLength={120}
          onFocus={() => setIsOpen(true)}
          className="w-full rounded-lg border border-slate-700 bg-slate-800 py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 transition-all focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />

        {loading ? (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-blue-500" />
        ) : null}
      </div>

      {isOpen && (query.trim() || results.length > 0) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border border-slate-700 bg-slate-800 shadow-2xl">
          {results.length > 0 ? (
            <div className="py-2">
              {results.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movie/${movie.id}`}
                  onClick={reset}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-700"
                >
                  {movie.poster_path ? (
                    <img
                      src={getPosterUrl(movie.poster_path, "w300")}
                      alt={movie.title}
                      className="h-12 w-8 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-8 items-center justify-center rounded bg-slate-600">
                      <span className="text-[10px] text-slate-400">No Image</span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-blue-300">
                      {movie.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      ★ {(movie.vote_average ?? 0).toFixed(1)}
                    </p>
                  </div>

                  <span className="text-slate-500 transition-colors hover:text-blue-300">
                    →
                  </span>
                </Link>
              ))}
            </div>
          ) : loading ? (
            <div className="px-4 py-8 text-center">
              <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-blue-500" />
              <p className="text-sm text-slate-400">Searching...</p>
            </div>
          ) : query.trim() ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-slate-400">
                {error ? "Search is unavailable right now." : <>No movies found for "{query}"</>}
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default LiveSearchDropdown;