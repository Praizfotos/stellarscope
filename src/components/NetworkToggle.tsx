import { useQueryClient } from '@tanstack/react-query';
import { useWalletStore } from '../store/walletStore';
import type { NetworkType } from '../types';

/**
 * Two-option control to switch between Mainnet and Testnet.
 * On change: updates Zustand store and invalidates all account/transaction queries.
 * Validates: Requirements 5.1, 5.2, 5.5
 */
export function NetworkToggle() {
  const { network, setNetwork } = useWalletStore();
  const queryClient = useQueryClient();

  const handleChange = (newNetwork: NetworkType) => {
    setNetwork(newNetwork);
    void queryClient.invalidateQueries({ queryKey: ['account'] });
    void queryClient.invalidateQueries({ queryKey: ['transactions'] });
  };

  return (
    <div className="flex items-center gap-1 rounded-lg bg-slate-200 p-1 text-sm dark:bg-slate-800">
      <button
        onClick={() => handleChange('mainnet')}
        className={`px-3 py-1 rounded-md transition-colors font-medium ${
          network === 'mainnet'
            ? 'bg-indigo-600 text-white'
            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        Mainnet
      </button>
      <button
        onClick={() => handleChange('testnet')}
        className={`px-3 py-1 rounded-md transition-colors font-medium ${
          network === 'testnet'
            ? 'bg-indigo-600 text-white'
            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        Testnet
      </button>
    </div>
  );
}
