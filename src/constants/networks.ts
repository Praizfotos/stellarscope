import type { NetworkType } from '../types';

export const HORIZON_MAINNET_URL = 'https://horizon.stellar.org';
export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';

export const STELLAR_EXPERT_BASE: Record<NetworkType, string> = {
  mainnet: 'https://stellar.expert/explorer/public',
  testnet: 'https://stellar.expert/explorer/testnet',
};
