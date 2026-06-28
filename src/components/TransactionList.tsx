import { useState, useMemo } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { useWalletStore } from '../store/walletStore';
import { TransactionFilter } from './TransactionFilter';
import { TransactionItem } from './TransactionItem';
import type { StellarTransaction } from '../types';

/**
 * Full transaction panel with filter bar, paginated list, load-more, and error/empty states.
 * Validates: Requirements 3.1–3.10
 */
export function TransactionList() {
  const { publicKey, network } = useWalletStore();
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useTransactions(publicKey, network);

  // All hooks must be called unconditionally — derived values come after
  const allTransactions: StellarTransaction[] = useMemo(
    () => data?.pages.flatMap((p) => p.transactions) ?? [],
    [data],
  );

  const distinctTypes = useMemo(
    () => Array.from(new Set(allTransactions.map((t) => t.type))),
    [allTransactions],
  );

  const filtered = useMemo(
    () =>
      activeFilter
        ? allTransactions.filter((t) => t.type === activeFilter)
        : allTransactions,
    [allTransactions, activeFilter],
  );

  if (!publicKey) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm dark:bg-slate-900 dark:border-transparent">
      <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4 dark:text-slate-300">
        Transaction History
      </h2>

      {/* Filter chips — only shown once data has loaded */}
      {!isLoading && !isError && allTransactions.length > 0 && (
        <TransactionFilter
          types={distinctTypes}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      )}

      {/* Initial loading skeletons */}
      {isLoading && (
        <div className="space-y-2" aria-label="Loading transactions">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse dark:bg-slate-800" />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div className="text-center py-6 space-y-3">
          <p className="text-red-400 text-sm" role="alert">
            {error?.message ?? 'Failed to load transactions.'}
          </p>
          <button
            onClick={() => void refetch()}
            className="px-4 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && allTransactions.length === 0 && (
        <p className="text-slate-500 text-sm text-center py-6 dark:text-slate-500">
          No transactions found for this account.
        </p>
      )}

      {/* Transaction rows */}
      {!isLoading && filtered.length > 0 && (
        <div className="space-y-2">
          {filtered.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} network={network} />
          ))}
        </div>
      )}

      {/* Fetching-next-page indicator (shown above Load More) */}
      {isFetchingNextPage && (
        <div className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading more transactions…
        </div>
      )}

      {/* Load More button — hidden when no more pages */}
      {!isLoading && !isError && hasNextPage && (
        <div className="mt-4 text-center">
          <button
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            {isFetchingNextPage ? 'Loading…' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
}
