import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, Star } from "lucide-react";
import { getIndianKidsMovies } from "@/api/tmdb";

interface Movie {
  id: number;
  title: string;
  overview: string;
  backdrop_path: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
}

const HeroBanner = () => {
  const [featured, setFeatured] = useState<Movie | null>(null);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const movies = await getIndianKidsMovies();
        if (movies.length > 0) {
          // Get the highest-rated movie as featured
          const highest = movies.reduce((prev: Movie, current: Movie) =>
            current.vote_average > prev.vote_average ? current : prev
          );
          setFeatured(highest);
        }
      } catch (error) {
        console.error("Error fetching featured movie:", error);
      }
    };

    fetchFeatured();
  }, []);

  if (!featured) {
    return (
      <section className="relative w-full h-[400px] sm:h-[480px] lg:h-[540px] overflow-hidden rounded-2xl mx-auto bg-gradient-to-br from-slate-800 to-slate-900">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-slate-300">Loading featured movie...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[400px] sm:h-[480px] lg:h-[540px] overflow-hidden rounded-2xl mx-auto">
      {/* Background */}
      <div className="absolute inset-0">
        {featured.backdrop_path ? (
          <img
            src={`https://image.tmdb.org/t/p/original${featured.backdrop_path}`}
            alt={featured.title}
            className="w-full h-full object-cover"
            loading="eager"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex flex-col justify-end p-6 sm:p-10 lg:p-14 max-w-2xl animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-blue-500/80 text-white text-xs font-bold">
            ⭐ Featured
          </span>
          <span className="px-3 py-1 rounded-full bg-green-500 text-white text-xs font-bold">
            5+
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-3">
          {featured.title}
        </h1>

        <p className="text-white/80 text-sm sm:text-base mb-4 line-clamp-2">
          {featured.overview}
        </p>

        <div className="flex items-center gap-3 mb-6 text-white/70 text-sm">
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            {featured.vote_average.toFixed(1)}/10
          </span>
          <span>•</span>
          <span>{new Date(featured.release_date).getFullYear()}</span>
        </div>

        <div className="flex gap-3">
          <Link
            to={`/movie/${featured.id}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-lg"
          >
            <Play className="h-4 w-4 fill-current" />
            View Details
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
