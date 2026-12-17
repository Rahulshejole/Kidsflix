import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getIndianKidsMovies, TmdbMovie } from "@/api/tmdb";
import { getPosterUrl } from "@/lib/utils";

const HeroBanner = () => {
  const [movie, setMovie] = useState<TmdbMovie | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchMovie = async () => {
      try {
        const data = await getIndianKidsMovies();
        if (mounted) {
          setMovie(data[0] ?? null);
        }
      } catch (error) {
        console.error("HeroBanner error:", error);
        if (mounted) setMovie(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchMovie();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <span className="ml-3">Loading featured movie...</span>
      </div>
    );
  }

  const background = movie?.backdrop_path || movie?.poster_path;
  const image = background ? getPosterUrl(background, background === movie?.poster_path ? "w780" : "w1280") : "";

  return (
    <section className="px-4 pt-4">
      <div
        className="relative overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900 shadow-2xl"
        style={{
          backgroundImage: image
            ? `linear-gradient(90deg, rgba(2,6,23,0.92), rgba(2,6,23,0.7), rgba(2,6,23,0.35)), url(${image})`
            : "linear-gradient(135deg, #0f172a, #111827, #1e1b4b)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="grid min-h-[420px] items-end gap-8 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-10">
          <div className="space-y-5">
            <div className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-xs font-semibold tracking-wide text-blue-200">
              Featured pick
            </div>

            <div className="space-y-3">
              <h2 className="max-w-2xl text-4xl font-black leading-tight text-white md:text-6xl">
                {movie?.title || "KidsFlix Hub"}
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                {movie?.overview ||
                  "Discover family-friendly movies, age-based picks, and safe entertainment for kids."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {movie && (
                <Link
                  to={"/movie/" + movie.id}
                  className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition-transform hover:scale-[1.02]"
                >
                  View details
                </Link>
              )}
              <Link
                to="/watchlist"
                className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/15"
              >
                Open watchlist
              </Link>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="ml-auto w-full max-w-sm overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/30 shadow-2xl backdrop-blur">
              {movie?.poster_path ? (
                <img
                  src={getPosterUrl(movie.poster_path, "w780")}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center bg-slate-800 text-slate-400">
                  No poster available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;