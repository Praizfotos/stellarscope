import { WalletConnect } from '../components/WalletConnect';
import { AccountCard } from '../components/AccountCard';
import { TransactionList } from '../components/TransactionList';
import { useWalletStore } from '../store/walletStore';

/**
 * Main dashboard page.
 * Composes WalletConnect + AccountCard side by side, TransactionList below.
 * Validates: Requirements 2.1, 3.1
 */
export function Dashboard() {
  const { publicKey } = useWalletStore();

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WalletConnect />
        {publicKey && <AccountCard />}
      </div>
      {publicKey && <TransactionList />}
    </main>
  );
}
