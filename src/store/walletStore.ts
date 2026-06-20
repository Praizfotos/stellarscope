import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NetworkType } from '../types';

interface WalletState {
  publicKey: string | null;
  network: NetworkType;
  setPublicKey: (key: string) => void;
  clearPublicKey: () => void;
  setNetwork: (network: NetworkType) => void;
}

/**
 * Global Zustand store for wallet connection and network state.
 * - publicKey: NOT persisted (users must reconnect on reload)
 * - network: persisted to localStorage via 'stellar-scope-wallet' key
 * Validates: Requirements 5.2, 5.6, 5.7, 5.8
 */
export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      publicKey: null,
      network: 'mainnet' as NetworkType,
      setPublicKey: (key: string) => set({ publicKey: key }),
      clearPublicKey: () => set({ publicKey: null }),
      setNetwork: (network: NetworkType) => set({ network }),
    }),
    {
      name: 'stellar-scope-wallet',
      // Only persist the network selection, not the public key
      partialize: (state) => ({ network: state.network }),
      // Handle missing/invalid localStorage value — default to mainnet
      merge: (persisted, current) => {
        const p = persisted as Partial<WalletState>;
        const validNetworks: NetworkType[] = ['mainnet', 'testnet'];
        const network: NetworkType =
          p.network && validNetworks.includes(p.network)
            ? p.network
            : 'mainnet';
        return { ...current, network };
      },
    },
  ),
);
