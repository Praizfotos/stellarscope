import { useWalletStore } from '../store/walletStore';

/**
 * Single-button light/dark mode toggle.
 * Persists through the global wallet store and applies the Tailwind dark variant.
 */
export function ThemeToggle() {
  const { darkMode, toggleDarkMode } = useWalletStore();

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
    >
      <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
    </button>
  );
}
