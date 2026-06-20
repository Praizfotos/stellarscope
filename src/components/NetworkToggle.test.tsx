import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NetworkToggle } from './NetworkToggle';
import { useWalletStore } from '../store/walletStore';

function renderWithQuery(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  useWalletStore.setState({ network: 'mainnet', publicKey: null });
  localStorage.clear();
});

describe('NetworkToggle', () => {
  it('renders both Mainnet and Testnet buttons', () => {
    renderWithQuery(<NetworkToggle />);
    expect(screen.getByText('Mainnet')).toBeTruthy();
    expect(screen.getByText('Testnet')).toBeTruthy();
  });

  it('highlights the active network button', () => {
    renderWithQuery(<NetworkToggle />);
    const mainnetBtn = screen.getByText('Mainnet');
    expect(mainnetBtn.className).toContain('bg-indigo-600');
  });

  it('updates store to testnet when Testnet is clicked', () => {
    renderWithQuery(<NetworkToggle />);
    fireEvent.click(screen.getByText('Testnet'));
    expect(useWalletStore.getState().network).toBe('testnet');
  });

  it('updates store back to mainnet when Mainnet is clicked', () => {
    useWalletStore.setState({ network: 'testnet' });
    renderWithQuery(<NetworkToggle />);
    fireEvent.click(screen.getByText('Mainnet'));
    expect(useWalletStore.getState().network).toBe('mainnet');
  });
});
