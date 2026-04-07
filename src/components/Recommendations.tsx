import { useEffect, useState } from "react";
import { getMovieRecommendations } from "@/api/tmdb";
import MovieCard from "@/components/MovieCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

interface RecommendationsProps {
  movieId: string;
  movieTitle?: string;
}

const Recommendations = ({ movieId, movieTitle }: RecommendationsProps) => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const data = await getMovieRecommendations(movieId);
        setRecommendations(data);
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [movieId]);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const amount = 500;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  if (loading) {
    return (
      <section className="py-12 md:py-16">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-8 flex items-center gap-3">
          <span className="w-1.5 h-10 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full"></span>
          Because You Watched This...
        </h2>
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500 mx-auto mb-2"></div>
            <p className="text-slate-400">Loading recommendations...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!recommendations.length) {
    return null;
  }

  return (
    <section className="py-12 md:py-16">
      <h2 className="text-3xl md:text-4xl font-black text-white mb-8 flex items-center gap-3">
        <span className="w-1.5 h-10 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full"></span>
        Because You Watched "{movieTitle}"...
      </h2>

      {/* Horizontal Scroll Container */}
      <div className="relative group">
        {/* Scroll Buttons */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/80 backdrop-blur-sm rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>

        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/80 backdrop-blur-sm rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </button>

        {/* Movies Scroll Container */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
        >
          {recommendations.map((movie) => (
            <div
              key={movie.id}
              className="flex-shrink-0 w-40 md:w-48"
            >
              <MovieCard
                movie={{
                  id: movie.id,
                  title: movie.title,
                  poster_path: movie.poster_path,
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
