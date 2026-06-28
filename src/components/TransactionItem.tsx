import type { StellarTransaction, NetworkType } from '../types';
import { truncateAddress, formatDate } from '../utils/formatters';
import { STELLAR_EXPERT_BASE } from '../constants/networks';

interface TransactionItemProps {
  transaction: StellarTransaction;
  network: NetworkType;
}

const TYPE_COLORS: Record<string, string> = {
  payment: 'bg-blue-500/20 text-blue-300',
  create_account: 'bg-emerald-500/20 text-emerald-300',
  change_trust: 'bg-yellow-500/20 text-yellow-300',
  manage_sell_offer: 'bg-purple-500/20 text-purple-300',
  manage_buy_offer: 'bg-purple-500/20 text-purple-300',
  set_options: 'bg-orange-500/20 text-orange-300',
  account_merge: 'bg-red-500/20 text-red-300',
  invoke_contract: 'bg-pink-500/20 text-pink-300',
  transaction: 'bg-slate-500/20 text-slate-600 dark:text-slate-300',
};

/**
 * Renders a single transaction row with type badge, date, source, memo, and link.
 * Validates: Requirement 3.2, Property 5
 */
export function TransactionItem({ transaction, network }: TransactionItemProps) {
  const badgeClass =
    TYPE_COLORS[transaction.type] ?? 'bg-slate-500/20 text-slate-300';

  const explorerUrl = `${STELLAR_EXPERT_BASE[network]}/tx/${transaction.id}`;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 flex flex-col gap-1 dark:bg-slate-800 dark:border-transparent">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold capitalize ${badgeClass}`}
        >
          {transaction.type.replace(/_/g, ' ')}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-500">{formatDate(transaction.createdAt)}</span>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span className="text-slate-500 text-xs dark:text-slate-400">From:</span>
        <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
          {truncateAddress(transaction.sourceAccount)}
        </span>
        {transaction.operationCount > 1 && (
          <span className="ml-auto text-xs text-slate-500 dark:text-slate-500">
            {transaction.operationCount} ops
          </span>
        )}
      </div>

      {transaction.memo && (
        <div className="text-xs text-slate-500 truncate dark:text-slate-400">
          Memo: <span className="text-slate-700 dark:text-slate-300">{transaction.memo}</span>
        </div>
      )}

      <div className="mt-1">
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-600 hover:text-indigo-500 transition-colors dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          View on Stellar Expert ↗
        </a>
      </div>
    </div>
  );
}
