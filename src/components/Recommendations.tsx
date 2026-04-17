import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

import MovieCard from "@/components/MovieCard";
import {
  getMovieRecommendations,
  type TmdbMovie,
} from "@/api/tmdb";

interface RecommendationsProps {
  movieId: string;
  movieTitle?: string;
}

const Recommendations = ({ movieId, movieTitle }: RecommendationsProps) => {
  const [recommendations, setRecommendations] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;

    const fetchRecommendations = async () => {
      if (!movieId) return;

      setLoading(true);
      setError(null);

      try {
        const data = await getMovieRecommendations(movieId);
        if (!mounted) return;

        const unique = Array.from(
          new Map(data.map((movie) => [movie.id, movie])).values()
        ).filter((movie) => String(movie.id) !== movieId);

        setRecommendations(unique);
      } catch (err) {
        console.error("Error fetching recommendations:", err);
        if (mounted) setError("Unable to load recommendations right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchRecommendations();

    return () => {
      mounted = false;
    };
  }, [movieId]);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: direction === "left" ? -520 : 520,
      behavior: "smooth",
    });
  };

  if (!movieId) return null;

  if (loading) {
    return (
      <section className="py-12 md:py-16">
        <h2 className="mb-8 flex items-center gap-3 text-3xl font-black text-white md:text-4xl">
          <span className="h-10 w-1.5 rounded-full bg-gradient-to-b from-purple-500 to-pink-600" />
          Because You Watched This
        </h2>

        <div className="flex h-48 items-center justify-center rounded-3xl border border-slate-700 bg-slate-900/50">
          <div className="text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <p className="text-slate-400">Loading recommendations...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 md:py-16">
        <h2 className="mb-4 flex items-center gap-3 text-3xl font-black text-white md:text-4xl">
          <span className="h-10 w-1.5 rounded-full bg-gradient-to-b from-purple-500 to-pink-600" />
          Because You Watched {movieTitle ? `"${movieTitle}"` : "this movie"}
        </h2>
        <p className="text-sm text-slate-400">{error}</p>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-16">
      <h2 className="mb-8 flex items-center gap-3 text-3xl font-black text-white md:text-4xl">
        <span className="h-10 w-1.5 rounded-full bg-gradient-to-b from-purple-500 to-pink-600" />
        Because You Watched {movieTitle ? `"${movieTitle}"` : "this movie"}
        <Sparkles className="h-5 w-5 text-purple-300" />
      </h2>

      <div className="relative group">
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll recommendations left"
          className="absolute left-0 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/80"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>

        <button
          onClick={() => scroll("right")}
          aria-label="Scroll recommendations right"
          className="absolute right-0 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/80"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-4 scroll-smooth"
        >
          {recommendations.map((movie) => (
            <div key={movie.id} className="w-40 flex-shrink-0 md:w-48">
              <MovieCard
                movie={{
                  id: movie.id,
                  title: movie.title,
                  poster_path: movie.poster_path ?? undefined,
                  vote_average: movie.vote_average,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Recommendations;