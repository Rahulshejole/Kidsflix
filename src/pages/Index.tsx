import { useState, useEffect } from "react";
import HeroBanner from "@/components/HeroBanner";
import MovieCard from "@/components/MovieCard";
import AgeFilterButtons from "@/components/AgeFilterButtons";
import { getIndianKidsMovies, getMoviesByAge } from "@/api/tmdb";

// Fallback navbar if real one fails
const FallbackNavbar = () => (
  <nav className="bg-slate-900/80 backdrop-blur border-b border-slate-800">
    <div className="max-w-7xl mx-auto px-4 py-4">
      <h1 className="text-2xl font-bold text-white">🎬 KidsFlix Hub</h1>
    </div>
  </nav>
);

const Index = () => {
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState<"5+" | "7+" | "13+">("5+");
  const [NavbarComponent, setNavbarComponent] = useState<any>(FallbackNavbar);

  // Try to load real Navbar on mount
  useEffect(() => {
    import("@/components/Navbar")
      .then((module) => {
        setNavbarComponent(() => module.default);
      })
      .catch(() => {
        // Keep fallback if import fails
        console.log("Using fallback navbar");
      });
  }, []);

  // Fetch initial movies from TMDB
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const data = await getIndianKidsMovies();
        setMovies(data);
      } catch (error) {
        console.error("Error fetching movies:", error);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const handleAgeChange = (age: "5+" | "7+" | "13+") => {
    setSelectedAge(age);
  };

  const handleMoviesChange = (newMovies: any[]) => {
    setMovies(newMovies);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Navbar */}
      <NavbarComponent />

      {/* Hero Banner */}
      <HeroBanner />

      {/* Content area */}
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {/* Age Filter Section */}
        <section>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-6 flex items-center gap-3">
            <span className="w-1.5 h-10 bg-gradient-to-b from-teal-500 to-cyan-600 rounded-full"></span>
            Content for Kids
          </h2>
          <AgeFilterButtons 
            onMoviesChange={handleMoviesChange}
            onAgeChange={handleAgeChange}
          />
        </section>

        {/* Movies Grid Section */}
        <section>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
            Movies for Age {selectedAge}
          </h2>

          {/* Loading State */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-slate-300">Loading movies...</p>
              </div>
            </div>
          ) : movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={{
                    id: movie.id,
                    title: movie.title,
                    poster_path: movie.poster_path,
                    vote_average: movie.vote_average,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-300 text-lg">No movies found for this age group</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Index;