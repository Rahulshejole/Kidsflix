import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Calendar,
  Clock,
  Play,
  Plus,
  AlertCircle,
  Check,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Recommendations from "@/components/Recommendations";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MovieDetailsSkeleton } from "@/components/Skeletons";
import { useApp } from "@/context/AppContext";
import {
  getMovieDetailsTMDB,
  getMovieTrailerTMDB,
  getMovieReviewsTMDB,
  type TmdbMovie,
  type TmdbVideo,
  type TmdbReview,
} from "@/api/tmdb";
import { getPosterUrl } from "@/lib/utils";

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { watchlist, toggleWatchlist } = useApp();

  const [movie, setMovie] = useState<TmdbMovie | null>(null);
  const [trailer, setTrailer] = useState<TmdbVideo | null>(null);
  const [reviews, setReviews] = useState<TmdbReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError("Invalid movie ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const [movieData, trailerData, reviewsData] = await Promise.all([
          getMovieDetailsTMDB(id),
          getMovieTrailerTMDB(id),
          getMovieReviewsTMDB(id),
        ]);

        if (!movieData || !movieData.title) {
          setMovie(null);
          setError("Movie not found.");
          return;
        }

        setMovie(movieData);
        setTrailer(trailerData);
        setReviews(reviewsData);
      } catch (err) {
        console.error("Error fetching movie data:", err);
        setError("Failed to load movie details.");
        setMovie(null);
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [id]);

  if (loading) {
    return <MovieDetailsSkeleton />;
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <Navbar />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-blue-400 transition hover:text-blue-300"
          >
            <ArrowLeft size={20} />
            Back to Movies
          </Link>

          <Alert className="border-red-500 bg-red-500/10">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-300">
              {error || "Movie not found"}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const inWatchlist = watchlist.includes(movie.id);
  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "—";
  const releaseDate = movie.release_date
    ? new Date(movie.release_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Unknown";

  const runtime = Number(movie.runtime ?? 0);
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  const runtimeString =
    runtime > 0
      ? hours > 0
        ? `${hours}h ${minutes}m`
        : `${minutes}m`
      : "Unknown";

  const backdrop = getPosterUrl(movie.backdrop_path, "w1280");
  const poster = getPosterUrl(movie.poster_path, "w500");
  const rating = Number(movie.vote_average ?? 0).toFixed(1);

  const scrollToTrailer = () => {
    document.getElementById("trailer")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleWatchlist = () => {
    toggleWatchlist(movie.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />

      <div className="relative w-full">
        <div className="relative h-[500px] overflow-hidden">
          {backdrop ? (
            <>
              <img
                src={backdrop}
                alt={movie.title}
                className="h-full w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/60 to-slate-950/95" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/40" />
            </>
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 to-slate-950" />
          )}

          <Link
            to="/"
            className="absolute left-6 top-6 z-20 flex items-center gap-2 rounded-lg bg-black/40 px-4 py-2 text-white backdrop-blur-md transition hover:bg-black/60"
          >
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back</span>
          </Link>
        </div>

        <div className="relative z-10 mx-auto -mt-48 max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-5 lg:gap-12">
            <div className="md:col-span-2 lg:col-span-1">
              {poster ? (
                <div className="group relative overflow-hidden rounded-3xl border border-slate-700 shadow-2xl transition-transform duration-300 hover:scale-105">
                  <img
                    src={poster}
                    alt={movie.title}
                    className="aspect-[2/3] w-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-colors group-hover:bg-black/40 group-hover:opacity-100">
                    <button
                      onClick={scrollToTrailer}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white transition hover:bg-blue-700"
                      disabled={!trailer}
                    >
                      <Play size={20} fill="currentColor" />
                      {trailer ? "Play" : "Trailer unavailable"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center rounded-3xl border border-slate-700 bg-slate-900 text-slate-400">
                  No poster
                </div>
              )}
            </div>

            <div className="md:col-span-3 lg:col-span-4 flex flex-col justify-end space-y-6 pb-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Badge className="rounded-full bg-blue-600 text-white hover:bg-blue-600">
                      TMDB
                    </Badge>
                    <Badge className="rounded-full bg-slate-800 text-slate-200 hover:bg-slate-800">
                      {releaseYear}
                    </Badge>
                    <Badge className="rounded-full bg-slate-800 text-slate-200 hover:bg-slate-800">
                      {movie.original_language?.toUpperCase() ?? "—"}
                    </Badge>
                  </div>

                  <h1 className="mb-3 text-4xl font-black leading-tight text-white md:text-6xl">
                    {movie.title}
                  </h1>

                  {movie.tagline ? (
                    <p className="text-xl italic font-light text-blue-300 md:text-2xl">
                      "{movie.tagline}"
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center gap-4 text-slate-300">
                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-amber-300">{rating}</span>
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2">
                      <Calendar className="h-4 w-4 text-blue-300" />
                      {releaseDate}
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2">
                      <Clock className="h-4 w-4 text-blue-300" />
                      {runtimeString}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:items-end">
                  <Button
                    onClick={scrollToTrailer}
                    variant="outline"
                    className="border-slate-700 bg-slate-950/50 text-white hover:bg-slate-800 hover:text-white"
                    disabled={!trailer}
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Watch Trailer
                  </Button>

                  <Button
                    onClick={handleToggleWatchlist}
                    className={`gap-2 ${
                      inWatchlist
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {inWatchlist ? (
                      <>
                        <Check className="h-4 w-4" />
                        In Watchlist
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Add to Watchlist
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <p className="max-w-4xl text-lg leading-8 text-slate-300">
                {movie.overview || "No overview available."}
              </p>

              {movie.genres?.length ? (
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <Badge
                      key={genre.id}
                      className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-1.5 text-slate-200 hover:bg-slate-900/70"
                    >
                      {genre.name}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 md:px-6">
        {trailer ? (
          <section id="trailer">
            <h2 className="mb-8 flex items-center gap-3 text-3xl font-black text-white md:text-4xl">
              <span className="h-10 w-1.5 rounded-full bg-gradient-to-b from-blue-500 to-indigo-600" />
              Trailer
            </h2>
            <div className="relative aspect-video overflow-hidden rounded-3xl border border-slate-700 bg-black shadow-2xl">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=0&modestbranding=1&rel=0`}
                title={`${movie.title} - ${trailer.name}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        ) : null}

        <section>
          <h2 className="mb-8 flex items-center gap-3 text-3xl font-black text-white md:text-4xl">
            <span className="h-10 w-1.5 rounded-full bg-gradient-to-b from-amber-500 to-orange-600" />
            Reviews
          </h2>

          {reviews.length > 0 ? (
            <div className="grid gap-6">
              {reviews.map((review, index) => (
                <div
                  key={review.id}
                  className="rounded-2xl border border-slate-700/60 bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-6 transition-colors hover:border-slate-600"
                >
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white">
                        {review.author}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Review #{index + 1}
                      </p>
                    </div>

                    {review.author_details?.rating ? (
                      <div className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-3 py-1">
                        <Star size={16} className="fill-amber-400 text-amber-400" />
                        <span className="text-sm font-bold text-amber-300">
                          {review.author_details.rating.toFixed(1)}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <p className="leading-relaxed text-slate-300">
                    {review.content.length > 200
                      ? `${review.content.substring(0, 200).trim()}...`
                      : review.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-700/40 bg-gradient-to-br from-slate-800/40 to-slate-900/40 p-12 text-center">
              <Star className="mx-auto mb-4 h-12 w-12 text-slate-600" />
              <p className="text-lg font-medium text-slate-400">
                No reviews available yet for this movie.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Be the first to share your thoughts!
              </p>
            </div>
          )}
        </section>

        <Recommendations movieId={id!} movieTitle={movie.title} />
      </div>
    </div>
  );
};

export default MovieDetails;