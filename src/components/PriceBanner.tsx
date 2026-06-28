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
      <div className="w-full bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-4 h-10 dark:bg-slate-900 dark:border-slate-700">
        <div className="h-4 w-24 bg-slate-200 rounded animate-pulse dark:bg-slate-700" />
        <div className="h-4 w-16 bg-slate-200 rounded animate-pulse dark:bg-slate-700" />
        <div className="h-4 w-32 bg-slate-200 rounded animate-pulse dark:bg-slate-700" />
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
    <div className="w-full bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-4 text-sm dark:bg-slate-900 dark:border-slate-700">
      <span className="text-slate-700 font-semibold dark:text-slate-300">XLM/USD</span>
      <span className="text-slate-950 font-mono dark:text-white">
        {price !== undefined ? `$${price.toFixed(4)}` : '--'}
      </span>
      <span className={`font-mono ${changeColor}`}>
        {change !== undefined
          ? `${changeSign}${change.toFixed(2)}%`
          : '--'}
      </span>
      {lastUpdated && (
        <span className="text-slate-500 text-xs ml-auto dark:text-slate-500">
          {isError || isStale ? '⚠ Stale · ' : ''}Updated {lastUpdated}
        </span>
      )}
    </div>
  );
}
