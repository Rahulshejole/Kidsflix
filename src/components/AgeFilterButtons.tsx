import { useState, useEffect } from "react";
import { getMoviesByAge } from "@/api/tmdb";

interface AgeFilterButtonsProps {
  onMoviesChange?: (movies: any[]) => void;
  onAgeChange?: (age: "5+" | "7+" | "13+") => void;
}

const AgeFilterButtons = ({ onMoviesChange, onAgeChange }: AgeFilterButtonsProps) => {
  const [selectedAge, setSelectedAge] = useState<"5+" | "7+" | "13+">("5+");
  const [loading, setLoading] = useState(false);

  const ageOptions = [
    { label: "👶 5+", value: "5+" as const },
    { label: "🧒 7+", value: "7+" as const },
    { label: "👨 13+", value: "13+" as const },
  ];

  const handleAgeChange = async (age: "5+" | "7+" | "13+") => {
    setSelectedAge(age);
    onAgeChange?.(age);
    
    if (onMoviesChange) {
      setLoading(true);
      try {
        const movies = await getMoviesByAge(age);
        onMoviesChange(movies);
      } catch (error) {
        console.error("Error fetching movies by age:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        {ageOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleAgeChange(option.value)}
            disabled={loading}
            className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
              selectedAge === option.value
                ? "bg-blue-600 text-white shadow-lg scale-105"
                : "bg-slate-700 text-slate-200 hover:bg-slate-600"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-blue-500"></div>
          <span>Loading movies...</span>
        </div>
      )}

      {/* Info Badge */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-300">
        <span className="font-semibold">Age {selectedAge} Content:</span>
        {selectedAge === "5+" && " Pure animation & family movies"}
        {selectedAge === "7+" && " Adventure, fantasy & family-friendly"}
        {selectedAge === "13+" && " Broader kids-safe content"}
      </div>
    </div>
  );
};

export default AgeFilterButtons;
