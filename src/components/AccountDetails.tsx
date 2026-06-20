import type { StellarAccount } from '../types';
import { truncateAddress, decodeBase64 } from '../utils/formatters';

interface AccountDetailsProps {
  account: StellarAccount;
}

/**
 * Sub-component of AccountCard.
 * Renders thresholds, signers, and data entries for a Stellar account.
 * Validates: Requirements 6.1–6.5
 */
export function AccountDetails({ account }: AccountDetailsProps) {
  const hasAdditionalSigners =
    account.signers.length > 1 ||
    (account.signers.length === 1 &&
      account.signers[0].key !== account.publicKey);

  const hasDataEntries = Object.keys(account.data).length > 0;

  return (
    <div className="space-y-4 mt-4 border-t border-slate-700 pt-4">
      {/* Thresholds */}
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Thresholds
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {(['low', 'med', 'high'] as const).map((level) => (
            <div key={level} className="bg-slate-800 rounded p-2 text-center">
              <div className="text-xs text-slate-400 capitalize">{level}</div>
              <div className="text-white font-mono text-sm">
                {account.thresholds[level]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signers */}
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Signers
        </h3>
        {hasAdditionalSigners ? (
          <ul className="space-y-1">
            {account.signers.map((signer) => (
              <li
                key={signer.key}
                className="flex items-center justify-between bg-slate-800 rounded px-3 py-2"
              >
                <span className="font-mono text-sm text-slate-300">
                  {truncateAddress(signer.key)}
                </span>
                <span className="text-xs text-slate-400 ml-2">
                  weight: {signer.weight}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 italic">No additional signers configured.</p>
        )}
      </div>

      {/* Data entries */}
      {hasDataEntries && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Data Entries
          </h3>
          <ul className="space-y-1">
            {Object.entries(account.data).map(([key, value]) => (
              <li
                key={key}
                className="flex items-start justify-between bg-slate-800 rounded px-3 py-2 gap-2"
              >
                <span className="font-mono text-xs text-slate-400 shrink-0">{key}</span>
                <span className="font-mono text-xs text-slate-300 text-right break-all">
                  {decodeBase64(value)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!hasDataEntries && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Data Entries
          </h3>
          <p className="text-sm text-slate-500 italic">No data entries present.</p>
        </div>
      )}
    </div>
  );
}
