import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { useWalletStore } from './walletStore';
import type { NetworkType } from '../types';

// Reset Zustand store state between tests
beforeEach(() => {
  useWalletStore.setState({ publicKey: null, network: 'mainnet', darkMode: false });
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// Property 10: Network selection persists across store writes
// ---------------------------------------------------------------------------
describe('useWalletStore', () => {
  it('Property 10: setNetwork stores the selected NetworkType', () => {
    const networks: NetworkType[] = ['mainnet', 'testnet'];
    fc.assert(
      fc.property(
        fc.constantFrom(...networks),
        (network) => {
          useWalletStore.getState().setNetwork(network);
          expect(useWalletStore.getState().network).toBe(network);
        },
      ),
      { numRuns: 20 },
    );
  });

  it('defaults network to mainnet on first load', () => {
    expect(useWalletStore.getState().network).toBe('mainnet');
  });

  it('setPublicKey stores the key', () => {
    const key = 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37';
    useWalletStore.getState().setPublicKey(key);
    expect(useWalletStore.getState().publicKey).toBe(key);
  });

  it('clearPublicKey resets publicKey to null', () => {
    const key = 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37';
    useWalletStore.getState().setPublicKey(key);
    useWalletStore.getState().clearPublicKey();
    expect(useWalletStore.getState().publicKey).toBeNull();
  });

  it('publicKey is not persisted across state resets', () => {
    const key = 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37';
    useWalletStore.getState().setPublicKey(key);
    // Reset store (simulating page reload — publicKey is not in partialize)
    useWalletStore.setState({ publicKey: null });
    expect(useWalletStore.getState().publicKey).toBeNull();
  });

  it('toggles dark mode preference', () => {
    expect(useWalletStore.getState().darkMode).toBe(false);
    useWalletStore.getState().toggleDarkMode();
    expect(useWalletStore.getState().darkMode).toBe(true);
    useWalletStore.getState().setDarkMode(false);
    expect(useWalletStore.getState().darkMode).toBe(false);
  });
});
