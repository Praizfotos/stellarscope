// Domain types for StellarScope
// All types exported from this single entry point per Requirement 7.1

export type NetworkType = 'mainnet' | 'testnet';

export interface StellarBalance {
  /** 'XLM' for native asset, e.g. 'USDC' for issued assets */
  assetCode: string;
  /** null for native XLM */
  assetIssuer: string | null;
  /** Decimal string, e.g. '1234.5678900' */
  balance: string;
  isNative: boolean;
}

export interface StellarAccount {
  publicKey: string;
  balances: StellarBalance[];
  /** Stringified int64 sequence number */
  sequence: string;
  subentryCount: number;
  thresholds: {
    low: number;
    med: number;
    high: number;
  };
  signers: Array<{
    key: string;
    weight: number;
  }>;
  /** key → base64-encoded value (raw from Horizon) */
  data: Record<string, string>;
}

export interface StellarTransaction {
  id: string;
  /** Human-readable operation type label */
  type: string;
  /** ISO 8601 date string */
  createdAt: string;
  sourceAccount: string;
  memo: string | null;
  operationCount: number;
}

export interface XlmPrice {
  usd: number;
  usd_24h_change: number;
  /** Unix timestamp in seconds */
  last_updated_at: number;
}
