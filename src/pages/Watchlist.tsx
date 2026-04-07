import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2, Bookmark } from "lucide-react";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import { getWatchlist, removeFromWatchlist } from "@/lib/utils";
import { getMoviesByIds } from "@/api/tmdb";

const Watchlist = () => {
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlistMovies = async () => {
      try {
        setLoading(true);
        const movieIds = getWatchlist();
        
        if (movieIds.length === 0) {
          setMovies([]);
          return;
        }

        const moviesData = await getMoviesByIds(movieIds);
        setMovies(moviesData);
      } catch (error) {
        console.error("Error fetching watchlist movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlistMovies();
  }, []);

  const handleRemoveFromWatchlist = (movieId: number) => {
    removeFromWatchlist(movieId);
    setMovies(movies.filter((m) => m.id !== movieId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-12">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition mb-4"
            >
              <ArrowLeft size={20} />
              Back to Home
            </Link>
            <h1 className="text-4xl md:text-5xl font-black text-white flex items-center gap-3">
              <Bookmark className="text-blue-500 fill-blue-500" size={40} />
              My Watchlist
            </h1>
            <p className="text-slate-400 mt-2">
              Your collection of favorite family movies
            </p>
          </div>

          {/* Movie Count Badge */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white text-center md:text-right">
            <p className="text-4xl font-black">{movies.length}</p>
            <p className="text-sm text-blue-100 mt-1">
              {movies.length === 1 ? "Movie" : "Movies"}
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-slate-300">Loading your watchlist...</p>
            </div>
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <div key={movie.id} className="group relative">
                {/* Movie Card */}
                <MovieCard
                  movie={{
                    id: movie.id,
                    title: movie.title,
                    poster_path: movie.poster_path,
                    vote_average: movie.vote_average,
                  }}
                />

                {/* Remove Button (Visible on Hover) */}
                <button
                  onClick={() => handleRemoveFromWatchlist(movie.id)}
                  className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/60 transition-colors rounded-2xl opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Remove from watchlist"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Trash2 className="h-6 w-6 text-red-400" />
                    <span className="text-xs font-bold text-white">Remove</span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-96">
            <Bookmark className="h-20 w-20 text-slate-700 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Your watchlist is empty
            </h2>
            <p className="text-slate-400 mb-6 text-center max-w-md">
              Start adding your favorite kids movies to your watchlist to keep track of what you want to watch!
            </p>
            <Link
              to="/"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
            >
              Explore Movies
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
