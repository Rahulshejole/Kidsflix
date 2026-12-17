import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroBanner from "@/components/HeroBanner";
import MovieCard from "@/components/MovieCard";
import AgeFilterButtons from "@/components/AgeFilterButtons";
import { getMoviesByAge, type TmdbMovie } from "@/api/tmdb";

type AgeOption = "5+" | "7+" | "13+";

const Index = () => {
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState<AgeOption>("5+");
  const [error, setError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getMoviesByAge(selectedAge)
      .then((data) => { if (active) setMovies(data); })
      .catch(() => {
        if (active) setError("Movie listings are unavailable right now.");
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [selectedAge, attempt]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <HeroBanner />

      <main className="space-y-8 p-6">
        <div>
          <h2 className="text-3xl font-bold">Content for Kids</h2>
          <p className="mt-2 text-slate-400">
            Browse family movies by age group.
          </p>
        </div>

        <AgeFilterButtons
          value={selectedAge}
          onChange={setSelectedAge}
          loading={loading}
        />

        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">
            Movies for Age {selectedAge}
          </h2>
        </div>

        {loading ? (
          <p className="text-slate-300">Loading movies...</p>
        ) : error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-red-300">
            <p>{error}</p>
            <button type="button" className="underline" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-slate-400">No movies found.</p>
        )}
      </main>
    </div>
  );
};

export default Index;