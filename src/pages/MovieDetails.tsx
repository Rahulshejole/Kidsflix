import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Star, Calendar, Clock, Play, Plus, AlertCircle, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Recommendations from "@/components/Recommendations";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MovieDetailsSkeleton } from "@/components/Skeletons";
import { 
  getMovieDetailsTMDB, 
  getMovieTrailerTMDB, 
  getMovieReviewsTMDB 
} from "@/api/tmdb";
import { 
  addToWatchlist, 
  removeFromWatchlist, 
  isInWatchlist,
  isHindiDubbed 
} from "@/lib/utils";

interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
  original_language?: string;
}

interface Trailer {
  id: string;
  key: string;
  type: string;
  site: string;
  name: string;
}

interface Review {
  id: string;
  author: string;
  content: string;
  author_details: { rating?: number };
}

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [trailer, setTrailer] = useState<Trailer | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);

  // 🎬 Fetch all data on mount with optimized dependency array
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);

        // Parallel API calls for better performance
        const [movieData, trailerData, reviewsData] = await Promise.all([
          getMovieDetailsTMDB(id),
          getMovieTrailerTMDB(id),
          getMovieReviewsTMDB(id),
        ]);

        // Validate movie data
        if (!movieData || !movieData.title) {
          setError("Movie not found");
          setMovie(null);
          return;
        }

        setMovie(movieData);
        setTrailer(trailerData);
        setReviews(reviewsData || []);

        // Check if in watchlist
        const movieIdNum = parseInt(id);
        setInWatchlist(isInWatchlist(movieIdNum));
      } catch (err) {
        console.error("Error fetching movie data:", err);
        setError("Failed to load movie details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Handle watchlist toggle
  const handleToggleWatchlist = () => {
    if (!movie) return;
    
    if (inWatchlist) {
      removeFromWatchlist(movie.id);
    } else {
      addToWatchlist(movie.id);
    }
    
    setInWatchlist(!inWatchlist);
  };

  // Show skeleton while loading
  if (loading) {
    return <MovieDetailsSkeleton />;
  }

  // Error state
  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition mb-6"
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

  // Format release date
  const releaseYear = new Date(movie.release_date).getFullYear();
  const releaseDate = new Date(movie.release_date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Format runtime
  const hours = Math.floor(movie.runtime / 60);
  const minutes = movie.runtime % 60;
  const runtimeString = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />

      {/* ═══════════════════ BACKDROP BANNER ═══════════════════ */}
      <div className="relative w-full">
        {/* Backdrop Image */}
        <div className="relative h-[500px] overflow-hidden">
          {movie.backdrop_path ? (
            <>
              <img
                src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
                alt={movie.title}
                className="w-full h-full object-cover"
                loading="eager"
              />
              {/* Premium Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/60 to-slate-950/95"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/40"></div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-950"></div>
          )}

          {/* Back Button - Top Left */}
          <Link
            to="/"
            className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-lg text-white transition-all duration-200"
          >
            <ArrowLeft size={20} />
            <span className="hidden sm:inline">Back</span>
          </Link>
        </div>

        {/* ═══════════════════ CONTENT SECTION ═══════════════════ */}
        <div className="max-w-7xl mx-auto px-4 -mt-48 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
            {/* ──────────── LEFT: POSTER (Floating Card) ──────────── */}
            <div className="md:col-span-2 lg:col-span-1">
              {movie.poster_path && (
                <div className="group relative">
                  <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-700 transform hover:scale-105 transition-transform duration-300">
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-auto object-cover aspect-[2/3]"
                      loading="eager"
                    />
                    
                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">
                        <Play size={20} fill="currentColor" />
                        Play
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ──────────── RIGHT: TITLE & DETAILS ──────────── */}
            <div className="md:col-span-3 lg:col-span-4 flex flex-col justify-end pb-8 space-y-6">
              {/* Title Section */}
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-5xl md:text-6xl font-black text-white leading-tight mb-3">
                      {movie.title}
                    </h1>
                    {movie.tagline && (
                      <p className="text-2xl text-blue-300 italic font-light">
                        "{movie.tagline}"
                      </p>
                    )}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col gap-3">
                    <button className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg">
                      <Play size={20} fill="currentColor" />
                      Play
                    </button>
                    <button
                      onClick={handleToggleWatchlist}
                      className={`flex items-center gap-2 px-5 py-3 rounded-lg font-bold transition-all ${
                        inWatchlist
                          ? "bg-green-600/20 text-green-300 hover:bg-green-600/30 border border-green-500/50"
                          : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                      }`}
                    >
                      {inWatchlist ? (
                        <>
                          <Check size={20} />
                          In List
                        </>
                      ) : (
                        <>
                          <Plus size={20} />
                          Add List
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Key Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {/* Rating */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-lg">
                    <Star className="text-yellow-400 fill-yellow-400" size={24} />
                    <span className="text-2xl font-bold text-yellow-300">
                      {movie.vote_average.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-sm text-slate-400">/10 Rating</span>
                </div>

                {/* Release Date */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-blue-500/20 px-4 py-2 rounded-lg">
                    <Calendar size={20} className="text-blue-400" />
                    <span className="font-bold text-blue-300">{releaseYear}</span>
                  </div>
                  <span className="text-sm text-slate-400">Release Year</span>
                </div>

                {/* Duration */}
                {movie.runtime > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-lg">
                      <Clock size={20} className="text-green-400" />
                      <span className="font-bold text-green-300">{runtimeString}</span>
                    </div>
                    <span className="text-sm text-slate-400">Duration</span>
                  </div>
                )}
              </div>

              {/* Genres */}
              {movie.genres && movie.genres.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-widest">
                    Genres
                  </p>
                  <div className="flex flex-wrap gap-2 items-center">
                    {movie.genres.map((genre) => (
                      <Badge
                        key={genre.id}
                        className="bg-indigo-600/40 text-indigo-200 border border-indigo-500/50 hover:bg-indigo-600/60 transition-colors"
                      >
                        {genre.name}
                      </Badge>
                    ))}
                    
                    {/* Hindi Dubbed Badge */}
                    {isHindiDubbed(movie) && (
                      <Badge className="bg-orange-600/40 text-orange-200 border border-orange-500/50 flex items-center gap-1">
                        <span>🎙</span> Hindi Dubbed
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Overview */}
              <div>
                <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">
                  Synopsis
                </p>
                <p className="text-slate-300 leading-relaxed text-base">
                  {movie.overview || "No synopsis available."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════ MAIN CONTENT AREA ═══════════════════ */}
      <div className="max-w-7xl mx-auto px-4 py-16 space-y-20">
        {/* ──────────── TRAILER SECTION ──────────── */}
        {trailer && (
          <section>
            <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
              <span className="w-1.5 h-10 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></span>
              Trailer
            </h2>
            <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-black aspect-video border border-slate-700">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=0&modestbranding=1&rel=0`}
                title={`${movie.title} - ${trailer.name}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </section>
        )}

        {/* ──────────── REVIEWS SECTION ──────────── */}
        <section>
          <h2 className="text-4xl font-black text-white mb-8 flex items-center gap-3">
            <span className="w-1.5 h-10 bg-gradient-to-b from-amber-500 to-orange-600 rounded-full"></span>
            Reviews
          </h2>

          {reviews.length > 0 ? (
            <div className="grid gap-6">
              {reviews.map((review, idx) => (
                <div
                  key={review.id}
                  className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/60 rounded-2xl p-6 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-white">
                        {review.author}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Review #{idx + 1}</p>
                    </div>
                    {review.author_details?.rating && (
                      <div className="flex items-center gap-1 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30">
                        <Star size={16} className="text-amber-400 fill-amber-400" />
                        <span className="text-amber-300 font-bold text-sm">
                          {review.author_details.rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-slate-300 leading-relaxed">
                    {review.content.length > 200
                      ? `${review.content.substring(0, 200).trim()}...`
                      : review.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-700/40 rounded-2xl p-12 text-center">
              <Star className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg font-medium">
                No reviews available yet for this movie.
              </p>
              <p className="text-slate-500 text-sm mt-2">
                Be the first to share your thoughts!
              </p>
            </div>
          )}
        </section>

        {/* ──────────── RECOMMENDATIONS SECTION ──────────── */}
        <Recommendations movieId={id!} movieTitle={movie.title} />
      </div>
    </div>
  );
};

export default MovieDetails;