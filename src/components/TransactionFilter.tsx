interface TransactionFilterProps {
  types: string[];
  activeFilter: string | null;
  onFilterChange: (type: string | null) => void;
}

/**
 * Row of filter chips for transaction type filtering.
 * Renders one chip per distinct operation type plus an "All" chip.
 * Validates: Requirement 3.3
 */
export function TransactionFilter({
  types,
  activeFilter,
  onFilterChange,
}: TransactionFilterProps) {
  if (types.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Filter by transaction type">
      <button
        onClick={() => onFilterChange(null)}
        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
          activeFilter === null
            ? 'bg-indigo-600 text-white'
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
        }`}
      >
        All
      </button>
      {types.map((type) => (
        <button
          key={type}
          onClick={() => onFilterChange(type)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
            activeFilter === type
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
          }`}
        >
          {type.replace(/_/g, ' ')}
        </button>
      ))}
    </div>
  );
}
