import { useApp } from "@/context/AppContext";
import { Filter } from "lucide-react";

const chipSets = {
  ageGroup: ["5+", "7+", "10+", "13+"],
  language: ["Hindi", "Hindi Dubbed", "English"],
  genre: ["Animation", "Adventure", "Comedy", "Drama", "Family", "Documentary", "Mythology"],
};

const FilterPanel = () => {
  const { filters, setFilters } = useApp();

  const toggle = (
    key: keyof typeof filters,
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }));
  };

  const hasFilters = filters.ageGroup.length > 0 || filters.language.length > 0 || filters.genre.length > 0;

  const clearAll = () => setFilters({ ageGroup: [], language: [], genre: [] });

  return (
    <div className="bg-card rounded-2xl p-4 sm:p-6 shadow-sm border border-border animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-primary" />
          <h3 className="font-bold text-foreground">Filters</h3>
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Age Group */}
      <div className="mb-4">
        <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">Age Group</p>
        <div className="flex flex-wrap gap-2">
          {chipSets.ageGroup.map((v) => (
            <Chip key={v} label={v} active={filters.ageGroup.includes(v)} onClick={() => toggle("ageGroup", v)} />
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="mb-4">
        <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">Language</p>
        <div className="flex flex-wrap gap-2">
          {chipSets.language.map((v) => (
            <Chip key={v} label={v} active={filters.language.includes(v)} onClick={() => toggle("language", v)} />
          ))}
        </div>
      </div>

      {/* Genre */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">Genre</p>
        <div className="flex flex-wrap gap-2">
          {chipSets.genre.map((v) => (
            <Chip key={v} label={v} active={filters.genre.includes(v)} onClick={() => toggle("genre", v)} />
          ))}
        </div>
      </div>
    </div>
  );
};

const Chip = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
      active
        ? "kf-gradient text-primary-foreground shadow-md"
        : "bg-muted text-muted-foreground hover:bg-muted/80"
    }`}
  >
    {label}
  </button>
);

export default FilterPanel;
