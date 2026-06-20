import { useXlmPrice } from '../hooks/useXlmPrice';

/**
 * Displays live XLM/USD price with 24h change and last-updated timestamp.
 * Retains stale data on error and shows a stale indicator.
 * Validates: Requirements 4.1–4.5
 */
export function PriceBanner() {
  const { data, isLoading, isError, isStale, dataUpdatedAt } = useXlmPrice();

  if (isLoading) {
    return (
      <div className="w-full bg-slate-900 border-b border-slate-700 px-4 py-2 flex items-center gap-4 h-10">
        <div className="h-4 w-24 bg-slate-700 rounded animate-pulse" />
        <div className="h-4 w-16 bg-slate-700 rounded animate-pulse" />
        <div className="h-4 w-32 bg-slate-700 rounded animate-pulse" />
      </div>
    );
  }

  const price = data?.usd;
  const change = data?.usd_24h_change;
  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString()
    : null;

  const changeColor =
    change === undefined || change === 0
      ? 'text-slate-400'
      : change > 0
        ? 'text-emerald-400'
        : 'text-red-400';

  const changeSign = change !== undefined && change > 0 ? '+' : '';

  return (
    <div className="w-full bg-slate-900 border-b border-slate-700 px-4 py-2 flex items-center gap-4 text-sm">
      <span className="text-slate-300 font-semibold">XLM/USD</span>
      <span className="text-white font-mono">
        {price !== undefined ? `$${price.toFixed(4)}` : '--'}
      </span>
      <span className={`font-mono ${changeColor}`}>
        {change !== undefined
          ? `${changeSign}${change.toFixed(2)}%`
          : '--'}
      </span>
      {lastUpdated && (
        <span className="text-slate-500 text-xs ml-auto">
          {isError || isStale ? '⚠ Stale · ' : ''}Updated {lastUpdated}
        </span>
      )}
    </div>
  );
}
