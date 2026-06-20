import { useState } from 'react';
import { isConnected, getAddress, requestAccess } from '@stellar/freighter-api';
import { useWalletStore } from '../store/walletStore';
import { isValidPublicKey } from '../utils/formatters';
import type { NetworkType } from '../types';

export interface UseWalletReturn {
  publicKey: string | null;
  network: NetworkType;
  isConnecting: boolean;
  error: string | null;
  connectFreighter: () => Promise<void>;
  connectManual: (key: string) => void;
  disconnect: () => void;
}

/**
 * Custom hook that wraps wallet connection logic.
 * Handles Freighter API v6 calls (getAddress / requestAccess) and manual key entry.
 * Validates: Requirements 1.1–1.10
 */
export function useWallet(): UseWalletReturn {
  const { publicKey, network, setPublicKey, clearPublicKey } = useWalletStore();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connectFreighter = async (): Promise<void> => {
    setIsConnecting(true);
    setError(null);
    try {
      // Check if Freighter is installed
      const connectedResult = await isConnected();
      if (connectedResult.error ?? !connectedResult.isConnected) {
        setError('Freighter extension is not installed');
        return;
      }

      // Try to get already-allowed address first
      const addressResult = await getAddress();
      if (addressResult.address) {
        setPublicKey(addressResult.address);
        return;
      }

      // Request access if not yet allowed
      const accessResult = await requestAccess();
      if (accessResult.error) {
        setError('Connection request was rejected');
        return;
      }
      if (accessResult.address) {
        setPublicKey(accessResult.address);
      } else {
        setError('Connection request was rejected');
      }
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('reject')) {
        setError('Connection request was rejected');
      } else {
        setError('Freighter extension is not installed');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const connectManual = (key: string): void => {
    setError(null);
    if (!isValidPublicKey(key)) {
      setError('Invalid Stellar public key. Must be a 56-character string beginning with G.');
      return;
    }
    setPublicKey(key);
  };

  const disconnect = (): void => {
    setError(null);
    clearPublicKey();
  };

  return {
    publicKey,
    network,
    isConnecting,
    error,
    connectFreighter,
    connectManual,
    disconnect,
  };
}
