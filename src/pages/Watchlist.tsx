import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2, Star } from "lucide-react";

import Navbar from "@/components/Navbar";
import { useApp } from "@/context/AppContext";
import { getMoviesByIds, type TmdbMovie } from "@/api/tmdb";

const Watchlist = () => {
  const { watchlist, toggleWatchlist } = useApp();
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadWatchlist = async () => {
      if (watchlist.length === 0) {
        setMovies([]);
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data = await getMoviesByIds(watchlist.map(String));
        if (!cancelled) {
          setMovies(data);
        }
      } catch (err) {
        console.error("Error loading watchlist:", err);
        if (!cancelled) {
          setMovies([]);
          setError("Failed to load your watchlist.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadWatchlist();

    return () => {
      cancelled = true;
    };
  }, [watchlist]);

  const handleRemove = (movieId: number) => {
    toggleWatchlist(movieId);
    setMovies((prev) => prev.filter((movie) => movie.id !== movieId));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-black">My Watchlist</h1>
          <p className="mt-2 text-slate-400">
            {watchlist.length > 0
              ? `${watchlist.length} saved movie${watchlist.length === 1 ? "" : "s"}`
              : "Movies you save will appear here."}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[2/3] animate-pulse rounded-2xl bg-slate-800"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-red-200">
            {error}
          </div>
        ) : movies.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="text-lg font-semibold text-white">Your watchlist is empty.</p>
            <p className="mt-2 text-slate-400">
              Add movies from the details page to see them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg"
              >
                <Link to={`/movie/${movie.id}`} className="block">
                  <div className="aspect-[2/3] overflow-hidden bg-slate-800">
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        alt={movie.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        No poster
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 p-3">
                    <h2 className="line-clamp-2 text-sm font-bold text-white">
                      {movie.title}
                    </h2>

                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      <span>{Number(movie.vote_average ?? 0).toFixed(1)}</span>
                    </div>
                  </div>
                </Link>

                <button
                  onClick={() => handleRemove(movie.id)}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Watchlist;