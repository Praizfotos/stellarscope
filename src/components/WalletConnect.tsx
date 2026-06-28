import { useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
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
  const [showQrCode, setShowQrCode] = useState(false);

  const handleManualSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    connectManual(inputValue.trim());
  };

  if (publicKey) {
    return (
      <div className="bg-slate-800 rounded-xl px-4 py-3 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="font-mono text-sm text-slate-200">
            {truncateAddress(publicKey)}
          </span>
          <button
            type="button"
            onClick={() => setShowQrCode((current) => !current)}
            className="ml-auto text-xs text-slate-400 hover:text-indigo-300 transition-colors"
            aria-expanded={showQrCode}
            aria-controls="connected-wallet-qr"
          >
            {showQrCode ? 'Hide QR' : 'Show QR'}
          </button>
          <button
            onClick={disconnect}
            className="text-xs text-slate-400 hover:text-red-400 transition-colors"
          >
            Disconnect
          </button>
        </div>
        {showQrCode && (
          <div
            id="connected-wallet-qr"
            className="flex flex-col items-center gap-2 rounded-lg bg-white p-3"
          >
            <QRCodeSVG value={publicKey} size={144} level="M" includeMargin />
            <span className="text-xs font-mono text-slate-700 break-all text-center">
              {publicKey}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl p-4 space-y-4">
      <h2 className="text-sm font-semibold text-slate-300">Connect Wallet</h2>

      {/* Freighter connect */}
      <button
        onClick={() => void connectFreighter()}
        disabled={isConnecting}
        className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
      >
        {isConnecting ? 'Connecting...' : 'Connect Freighter Wallet'}
      </button>

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-slate-700" />
        <span className="mx-3 text-xs text-slate-500">or</span>
        <div className="flex-grow border-t border-slate-700" />
      </div>

      {/* Manual key entry */}
      <form onSubmit={handleManualSubmit} className="space-y-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter Stellar public key (G...)"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          aria-label="Stellar public key"
        />
        {error && (
          <p className="text-xs text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Explore Account
        </button>
      </form>
    </div>
  );
}
