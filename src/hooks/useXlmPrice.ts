import { useQuery } from '@tanstack/react-query';
import type { XlmPrice } from '../types';

// Primary source: CoinGecko free API
const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price' +
  '?ids=stellar&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true';

// Fallback source: Stellar's own ticker data via Coinpaprika (no CORS issues)
const FALLBACK_URL =
  'https://api.coinpaprika.com/v1/tickers/xlm-stellar?quotes=USD';

async function fetchXlmPrice(): Promise<XlmPrice> {
  // Try CoinGecko first
  try {
    const res = await fetch(COINGECKO_URL);
    if (res.ok) {
      const json = await res.json() as Record<string, unknown>;
      const stellar = json.stellar as XlmPrice;
      if (stellar?.usd !== undefined) return stellar;
    }
  } catch {
    // fall through to backup
  }

  // Fallback: Coinpaprika
  const res = await fetch(FALLBACK_URL);
  if (!res.ok) {
    throw new Error(`Price fetch failed: ${res.status}`);
  }
  const json = await res.json() as {
    quotes: { USD: { price: number; percent_change_24h: number } };
  };
  const usd = json.quotes.USD;
  return {
    usd: usd.price,
    usd_24h_change: usd.percent_change_24h,
    last_updated_at: Math.floor(Date.now() / 1000),
  };
}

/**
 * Custom hook that fetches live XLM price.
 * Tries CoinGecko first, falls back to Coinpaprika on failure.
 * Refreshes every 60 seconds. Retains stale data on error.
 * Validates: Requirements 4.1, 4.2, 4.4
 */
export function useXlmPrice() {
  return useQuery<XlmPrice, Error>({
    queryKey: ['xlm-price'],
    queryFn: fetchXlmPrice,
    refetchInterval: 60_000,
    staleTime: 60_000,
    placeholderData: (prev) => prev,
    retry: 2,
  });
}
