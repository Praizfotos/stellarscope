import { useAccount } from '../hooks/useAccount';
import { useWalletStore } from '../store/walletStore';
import { formatBalance } from '../utils/formatters';
import { AccountDetails } from './AccountDetails';

/**
 * Displays account balances, sequence number, subentry count, and advanced details.
 * Shows skeleton loader while fetching, error state for unfunded/not-found accounts.
 * Validates: Requirements 2.1–2.5, 6.1–6.5
 */
export function AccountCard() {
  const { publicKey, network } = useWalletStore();
  const { data: account, isLoading, isError, error } = useAccount(publicKey, network);

  if (!publicKey) return null;

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse dark:bg-slate-800 dark:border-transparent">
        <div className="h-4 bg-slate-200 rounded w-1/3 dark:bg-slate-700" />
        <div className="h-8 bg-slate-200 rounded w-1/2 dark:bg-slate-700" />
        <div className="h-4 bg-slate-200 rounded w-2/3 dark:bg-slate-700" />
        <div className="h-4 bg-slate-200 rounded w-1/2 dark:bg-slate-700" />
      </div>
    );
  }

  if (isError || !account) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 dark:bg-slate-800 dark:border-transparent">
        <p className="text-red-400 text-sm" role="alert">
          {error?.message?.includes('404') || error?.message?.includes('not found')
            ? 'Account not found or not funded on this network.'
            : (error?.message ?? 'Failed to load account data.')}
        </p>
      </div>
    );
  }

  const xlmBalance = account.balances.find((b) => b.isNative);
  const tokenBalances = account.balances.filter((b) => !b.isNative);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm dark:bg-slate-800 dark:border-transparent">
      {/* XLM Balance */}
      <div>
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1 dark:text-slate-400">
          XLM Balance
        </div>
        <div className="text-2xl font-bold text-slate-950 font-mono dark:text-white">
          {xlmBalance ? formatBalance(xlmBalance.balance) : '0.0000000'} XLM
        </div>
      </div>

      {/* Token Balances */}
      {tokenBalances.length > 0 && (
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 dark:text-slate-400">
            Assets
          </div>
          <ul className="space-y-1">
            {tokenBalances.map((b) => (
              <li
                key={`${b.assetCode}-${b.assetIssuer ?? 'native'}`}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-700 font-semibold dark:text-slate-300">{b.assetCode}</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{formatBalance(b.balance)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Account Meta */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-100 rounded p-2 dark:bg-slate-900">
          <div className="text-xs text-slate-500 mb-1 dark:text-slate-500">Sequence</div>
          <div className="font-mono text-slate-800 text-xs truncate dark:text-slate-200">{account.sequence}</div>
        </div>
        <div className="bg-slate-100 rounded p-2 dark:bg-slate-900">
          <div className="text-xs text-slate-500 mb-1 dark:text-slate-500">Subentries</div>
          <div className="font-mono text-slate-800 dark:text-slate-200">{account.subentryCount}</div>
        </div>
      </div>

      {/* Advanced details */}
      <AccountDetails account={account} />
    </div>
  );
}
