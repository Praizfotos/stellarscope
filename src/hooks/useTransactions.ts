import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchTransactions } from '../services/stellarService';
import type { StellarTransaction, NetworkType } from '../types';

interface TransactionPage {
  transactions: StellarTransaction[];
  nextCursor: string | null;
}

/**
 * Custom hook for paginated transaction fetching using infinite query.
 * Pages use paging_token cursor for pagination.
 * Validates: Requirements 3.1, 3.5
 */
export function useTransactions(publicKey: string | null, network: NetworkType) {
  return useInfiniteQuery<TransactionPage, Error>({
    queryKey: ['transactions', publicKey, network],
    queryFn: ({ pageParam }) =>
      fetchTransactions(publicKey!, network, pageParam as string | undefined),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    initialPageParam: undefined,
    enabled: !!publicKey,
    staleTime: 30_000,
    retry: 1,
  });
}
