import { useEffect, useMemo, useState } from 'react';
import type { NetworkType, StellarBalance } from '../types';
import { truncateAddress } from '../utils/formatters';

interface AssetModalProps {
  asset: StellarBalance;
  network: NetworkType;
  onClose: () => void;
}

interface HorizonTrade {
  id: string;
  price: {
    n: string;
    d: string;
  };
}

function getHorizonUrl(network: NetworkType): string {
  return network === 'mainnet'
    ? 'https://horizon.stellar.org'
    : 'https://horizon-testnet.stellar.org';
}

function getStellarExpertNetwork(network: NetworkType): string {
  return network === 'mainnet' ? 'public' : 'testnet';
}

function assetTypeForCode(code: string): string {
  return code.length <= 4 ? 'credit_alphanum4' : 'credit_alphanum12';
}

function priceFromTrade(trade: HorizonTrade): number | null {
  const numerator = Number(trade.price.n);
  const denominator = Number(trade.price.d);

  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return null;
  }

  return numerator / denominator;
}

/**
 * Modal with issued-asset metadata and optional recent Stellar DEX trade sparkline.
 */
export function AssetModal({ asset, network, onClose }: AssetModalProps) {
  const [prices, setPrices] = useState<number[]>([]);
  const [isLoadingTrades, setIsLoadingTrades] = useState(
    !asset.isNative && Boolean(asset.assetIssuer),
  );
  const [tradeError, setTradeError] = useState<string | null>(null);

  useEffect(() => {
    if (!asset.assetIssuer || asset.isNative) return;

    const controller = new AbortController();
    const params = new URLSearchParams({
      base_asset_type: assetTypeForCode(asset.assetCode),
      base_asset_code: asset.assetCode,
      base_asset_issuer: asset.assetIssuer,
      order: 'desc',
      limit: '12',
    });

    fetch(`${getHorizonUrl(network)}/trades?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Recent trade data is unavailable.');
        }
        return response.json();
      })
      .then((data: { _embedded?: { records?: HorizonTrade[] } }) => {
        const nextPrices =
          data._embedded?.records
            ?.map(priceFromTrade)
            .filter((price): price is number => price !== null)
            .reverse() ?? [];

        setPrices(nextPrices);
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') {
          setTradeError(error.message);
          setPrices([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingTrades(false);
        }
      });

    return () => controller.abort();
  }, [asset.assetCode, asset.assetIssuer, asset.isNative, network]);

  const chartBars = useMemo(() => {
    if (prices.length === 0) return [];

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;

    return prices.map((price) => ({
      price,
      height: 20 + ((price - min) / range) * 56,
    }));
  }, [prices]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-slate-800 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="asset-modal-title" className="text-lg font-semibold text-white">
              {asset.assetCode}
            </h2>
            <p className="text-xs text-slate-400">Issued asset details</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-700 hover:text-white"
            aria-label="Close asset details"
          >
            ×
          </button>
        </div>

        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Full asset code</dt>
            <dd className="font-mono text-slate-100">{asset.assetCode}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Issuer</dt>
            <dd>
              {asset.assetIssuer ? (
                <a
                  href={`https://stellar.expert/explorer/${getStellarExpertNetwork(network)}/account/${asset.assetIssuer}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-indigo-300 hover:text-indigo-200"
                >
                  {truncateAddress(asset.assetIssuer)}
                </a>
              ) : (
                <span className="text-slate-300">Native asset</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-5 rounded-lg bg-slate-900 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">Recent DEX trades</h3>
            {prices.length > 0 && (
              <span className="text-xs text-slate-500">{prices.length} trades</span>
            )}
          </div>

          {isLoadingTrades && <p className="text-sm text-slate-400">Loading trade data…</p>}

          {!isLoadingTrades && chartBars.length > 0 && (
            <div className="flex h-20 items-end gap-1" aria-label="Recent trade price chart">
              {chartBars.map((bar, index) => (
                <div
                  key={`${bar.price}-${index}`}
                  className="flex-1 rounded-t bg-indigo-400"
                  style={{ height: `${bar.height}px` }}
                  title={`Price: ${bar.price.toFixed(7)}`}
                />
              ))}
            </div>
          )}

          {!isLoadingTrades && chartBars.length === 0 && (
            <p className="text-sm text-slate-400">
              {tradeError ?? 'No recent Stellar DEX trades are available for this asset.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
