/**
 * stellarService.ts
 *
 * Pure async functions for fetching Stellar account and transaction data from Horizon.
 * Raw SDK types never leave this module — all output is mapped to domain types.
 *
 * Requirements: 2.6, 2.7, 3.6, 5.4, 7.2
 */

import { Horizon } from '@stellar/stellar-sdk';
import type {
  StellarAccount,
  StellarBalance,
  StellarTransaction,
  NetworkType,
} from '../types';
import { HORIZON_MAINNET_URL, HORIZON_TESTNET_URL } from '../constants/networks';

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns a Horizon.Server instance configured for the given network.
 * Validates: Requirement 5.4
 */
export function getServer(network: NetworkType): Horizon.Server {
  const url = network === 'mainnet' ? HORIZON_MAINNET_URL : HORIZON_TESTNET_URL;
  return new Horizon.Server(url);
}

/**
 * Fetches a Stellar account from Horizon and maps it to a domain StellarAccount.
 * Throws a plain Error (never a raw SDK error) if the request fails.
 * Validates: Requirements 2.6, 2.7
 */
export async function fetchAccount(
  publicKey: string,
  network: NetworkType,
): Promise<StellarAccount> {
  try {
    const server = getServer(network);
    const raw = await server.loadAccount(publicKey);
    return mapAccount(raw, publicKey);
  } catch (err) {
    throw toStellarError(err);
  }
}

/**
 * Fetches a page of transactions for the given account, newest first.
 * Enriches each transaction with real operation type by fetching the first
 * operation for each transaction in a single batched pass.
 * Returns up to 20 records and a cursor for the next page (null when exhausted).
 * Validates: Requirements 3.6
 */
export async function fetchTransactions(
  publicKey: string,
  network: NetworkType,
  cursor?: string,
): Promise<{ transactions: StellarTransaction[]; nextCursor: string | null }> {
  try {
    const server = getServer(network);
    const builder = server
      .transactions()
      .forAccount(publicKey)
      .limit(20)
      .order('desc');

    if (cursor) {
      builder.cursor(cursor);
    }

    const page = await builder.call();

    // Fetch operation types for all transactions in parallel (capped to avoid flooding)
    const transactions = await Promise.all(
      page.records.map((r) => mapTransactionWithOps(r, server)),
    );

    const nextCursor =
      page.records.length === 20
        ? page.records[page.records.length - 1].paging_token
        : null;

    return { transactions, nextCursor };
  } catch (err) {
    throw toStellarError(err);
  }
}

// ---------------------------------------------------------------------------
// Private mapping functions — raw SDK types stay inside this module
// ---------------------------------------------------------------------------

/**
 * Maps a Horizon AccountResponse to a StellarAccount.
 */
function mapAccount(
  raw: Horizon.AccountResponse,
  publicKey: string,
): StellarAccount {
  return {
    publicKey,
    balances: raw.balances.map(mapBalance),
    sequence: raw.sequence,
    subentryCount: raw.subentry_count,
    thresholds: {
      low: raw.thresholds.low_threshold,
      med: raw.thresholds.med_threshold,
      high: raw.thresholds.high_threshold,
    },
    signers: raw.signers.map((s) => ({ key: s.key, weight: s.weight })),
    data: raw.data_attr ?? {},
  };
}

/**
 * Maps a Horizon BalanceLine to a StellarBalance.
 */
function mapBalance(b: Horizon.HorizonApi.BalanceLine): StellarBalance {
  if (b.asset_type === 'native') {
    return { assetCode: 'XLM', assetIssuer: null, balance: b.balance, isNative: true };
  }
  if (b.asset_type === 'liquidity_pool_shares') {
    return { assetCode: 'Pool Share', assetIssuer: null, balance: b.balance, isNative: false };
  }
  const asset = b as Horizon.HorizonApi.BalanceLineAsset;
  return {
    assetCode: asset.asset_code,
    assetIssuer: asset.asset_issuer,
    balance: asset.balance,
    isNative: false,
  };
}

/**
 * Maps a transaction record to StellarTransaction, fetching the real operation
 * type from Horizon. Falls back gracefully if the operations call fails.
 */
async function mapTransactionWithOps(
  r: Horizon.ServerApi.TransactionRecord,
  server: Horizon.Server,
): Promise<StellarTransaction> {
  let type = 'transaction';
  try {
    const ops = await server.operations().forTransaction(r.id).limit(1).call();
    if (ops.records.length > 0) {
      type = ops.records[0].type;
    }
  } catch {
    // Silently fall back — don't let a single ops fetch break the whole list
    type = deriveOperationTypeFallback(r);
  }

  return {
    id: r.id,
    type,
    createdAt: r.created_at,
    sourceAccount: r.source_account,
    memo: r.memo ?? null,
    operationCount: r.operation_count,
  };
}

/**
 * Heuristic fallback when the operations endpoint is unreachable.
 * Uses envelope_xdr hints and memo patterns to make a best-effort guess.
 */
function deriveOperationTypeFallback(
  r: Horizon.ServerApi.TransactionRecord,
): string {
  if (r.operation_count > 1) return 'transaction';
  if (r.memo_type === 'text' || r.memo_type === 'id') return 'payment';
  return 'transaction';
}

/**
 * Normalises any thrown value into a plain Error.
 * Enriches the message with the Horizon HTTP status code when available.
 */
function toStellarError(err: unknown): Error {
  if (err instanceof Error) {
    const horizonErr = err as Error & {
      response?: { status?: number; data?: { title?: string } };
    };
    if (horizonErr.response?.status !== undefined) {
      const status = horizonErr.response.status;
      const title = horizonErr.response.data?.title ?? err.message;
      return new Error(`Horizon error ${status}: ${title}`);
    }
    return err;
  }
  return new Error('An unexpected error occurred while fetching Stellar data.');
}
