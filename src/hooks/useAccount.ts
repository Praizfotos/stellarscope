import { useQuery } from '@tanstack/react-query';
import { fetchAccount } from '../services/stellarService';
import type { StellarAccount, NetworkType } from '../types';

/**
 * Custom hook for fetching a Stellar account.
 * Wraps useQuery with 30-second stale time.
 * Validates: Requirements 2.1, 2.3
 */
export function useAccount(publicKey: string | null, network: NetworkType) {
  return useQuery<StellarAccount, Error>({
    queryKey: ['account', publicKey, network],
    queryFn: () => fetchAccount(publicKey!, network),
    enabled: !!publicKey,
    staleTime: 30_000,
    retry: 1,
  });
}
