import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { getPosterUrl } from "@/lib/utils";

interface MovieCardProps {
  movie: {
    id: number;
    title: string;
    poster_path?: string | null;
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
  const posterUrl = movie.poster || getPosterUrl(movie.poster_path, "w500");
  const rating = movie.rating ?? movie.vote_average ?? 0;

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group block w-[160px] flex-shrink-0 sm:w-[180px] lg:w-[200px]"
    >
      <div className="overflow-hidden rounded-2xl bg-slate-800 shadow-md transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl">
        <div className="relative aspect-[2/3] overflow-hidden bg-slate-700">
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={movie.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
              <span className="px-4 text-center text-slate-400">No Image</span>
            </div>
          )}

          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {movie.ageRating && (
              <span
                className={`${
                  ageBadgeColors[movie.ageRating] || "bg-slate-600"
                } rounded-full px-2 py-0.5 text-[10px] font-bold text-white`}
              >
                {movie.ageRating}
              </span>
            )}
            {movie.hindiDubbed && (
              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                Hindi Dubbed
              </span>
            )}
          </div>

          {movie.tag && (
            <div className="absolute right-2 top-2">
              <span
                className={`${
                  tagColors[movie.tag] || "bg-slate-600"
                } rounded-full px-2 py-0.5 text-[10px] font-bold text-white`}
              >
                {movie.tag}
              </span>
            </div>
          )}
        </div>

        <div className="p-3">
          <h3 className="truncate text-sm font-bold text-white">{movie.title}</h3>
          {rating > 0 && (
            <div className="mt-1 flex items-center gap-1">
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