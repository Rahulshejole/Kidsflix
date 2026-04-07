import { Link } from "react-router-dom";
import { Star } from "lucide-react";

interface MovieCardProps {
  movie: {
    id: number;
    title: string;
    poster_path?: string;
    poster?: string;
    vote_average?: number;
    rating?: number;
    ageRating?: string;
    hindiDubbed?: boolean;
    tag?: string;
  };
}

const ageBadgeColors: Record<string, string> = {
  "5+": "bg-green-500",
  "7+": "bg-blue-500",
  "10+": "bg-purple-500",
  "13+": "bg-orange-500",
};

const tagColors: Record<string, string> = {
  Fun: "bg-pink-500",
  Learning: "bg-cyan-500",
  Adventure: "bg-orange-500",
  Family: "bg-indigo-500",
};

const MovieCard = ({ movie }: MovieCardProps) => {
  const posterUrl = movie.poster || (movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "");
  const rating = movie.rating ?? movie.vote_average ?? 0;

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group flex-shrink-0 w-[160px] sm:w-[180px] lg:w-[200px] block"
    >
      <div className="relative rounded-2xl overflow-hidden bg-slate-800 shadow-md transition-all duration-300 group-hover:shadow-xl group-hover:scale-105">
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden bg-slate-700">
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
              <span className="text-slate-400 text-center px-4">No Image</span>
            </div>
          )}
          
          {/* Overlay badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {movie.ageRating && (
              <span className={`${ageBadgeColors[movie.ageRating] || "bg-slate-600"} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>
                {movie.ageRating}
              </span>
            )}
            {movie.hindiDubbed && (
              <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                Hindi Dubbed
              </span>
            )}
          </div>
          
          {movie.tag && (
            <div className="absolute top-2 right-2">
              <span className={`${tagColors[movie.tag] || "bg-slate-600"} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>
                {movie.tag}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-bold text-sm text-white truncate">{movie.title}</h3>
          {rating > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-semibold text-slate-300">
                {rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
