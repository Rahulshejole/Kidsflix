type AgeOption = "5+" | "7+" | "13+";

interface Props {
  value: AgeOption;
  onChange: (age: AgeOption) => void;
  loading?: boolean;
}

const options: Array<{ value: AgeOption; label: string; emoji: string }> = [
  { value: "5+", label: "5+", emoji: "👶" },
  { value: "7+", label: "7+", emoji: "🧒" },
  { value: "13+", label: "13+", emoji: "🧑" },
];

const AgeFilterButtons = ({ value, onChange, loading = false }: Props) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            disabled={loading}
            aria-pressed={isActive}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            } ${loading ? "cursor-not-allowed opacity-70" : ""}`}
          >
            {option.emoji} {option.label}
          </button>
        );
      })}

      {loading ? (
        <span className="ml-2 text-sm text-slate-400">Loading...</span>
      ) : null}
    </div>
  );
};

export default AgeFilterButtons;