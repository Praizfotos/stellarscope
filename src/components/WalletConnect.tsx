import { useState, type FormEvent } from 'react';
import { useWallet } from '../hooks/useWallet';
import { truncateAddress } from '../utils/formatters';

/**
 * Handles wallet connection via Freighter or manual public key entry.
 * Validates: Requirements 1.1–1.10
 */
export function WalletConnect() {
  const { publicKey, isConnecting, error, connectFreighter, connectManual, disconnect } =
    useWallet();
  const [inputValue, setInputValue] = useState('');

  const handleManualSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    connectManual(inputValue.trim());
  };

  if (publicKey) {
    return (
      <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm dark:bg-slate-800 dark:border-transparent">
        <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <span className="font-mono text-sm text-slate-700 dark:text-slate-200">
          {truncateAddress(publicKey)}
        </span>
        <button
          onClick={disconnect}
          className="ml-auto text-xs text-slate-500 hover:text-red-600 transition-colors dark:text-slate-400 dark:hover:text-red-400"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm dark:bg-slate-800 dark:border-transparent">
      <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Connect Wallet</h2>

      {/* Freighter connect */}
      <button
        onClick={() => void connectFreighter()}
        disabled={isConnecting}
        className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
      >
        {isConnecting ? 'Connecting...' : 'Connect Freighter Wallet'}
      </button>

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
        <span className="mx-3 text-xs text-slate-500 dark:text-slate-500">or</span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
      </div>

      {/* Manual key entry */}
      <form onSubmit={handleManualSubmit} className="space-y-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter Stellar public key (G...)"
          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:placeholder-slate-500"
          aria-label="Stellar public key"
        />
        {error && (
          <p className="text-xs text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full py-2 px-4 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors dark:bg-slate-700 dark:hover:bg-slate-600"
        >
          Explore Account
        </button>
      </form>
    </div>
  );
}
