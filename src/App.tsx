import { useWalletStore } from './store/walletStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PriceBanner } from './components/PriceBanner';
import { NetworkToggle } from './components/NetworkToggle';
import { Dashboard } from './pages/Dashboard';

/**
 * Root application component.
 * Renders: PriceBanner, NetworkToggle, conditional TESTNET badge, Dashboard.
 * Validates: Requirements 5.1, 5.3
 */
function App() {
  const { network } = useWalletStore();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Price banner */}
      <PriceBanner />

      {/* Top nav */}
      <header className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-white tracking-tight">
            ✦ StellarScope
          </h1>
          {/* TESTNET badge — always visible when testnet is active */}
          <ErrorBoundary fallback={null}>
            {network === 'testnet' && (
              <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-0.5 rounded">
                TESTNET
              </span>
            )}
          </ErrorBoundary>
        </div>
        <NetworkToggle />
      </header>

      {/* Main content */}
      <Dashboard />
    </div>
  );
}

export default App;
