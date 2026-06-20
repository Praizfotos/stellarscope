import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { getServer } from './stellarService';
import { HORIZON_MAINNET_URL, HORIZON_TESTNET_URL } from '../constants/networks';
import type { NetworkType } from '../types';

// ---------------------------------------------------------------------------
// Property 9: getServer returns URL-matched server per network
// ---------------------------------------------------------------------------
describe('getServer', () => {
  it('Property 9: returns mainnet server for "mainnet"', () => {
    const server = getServer('mainnet');
    // Horizon.Server stores the URL as serverURL property
    const url = (server as unknown as { serverURL: { toString(): string } }).serverURL.toString();
    expect(url).toContain(HORIZON_MAINNET_URL.replace('https://', ''));
  });

  it('Property 9: returns testnet server for "testnet"', () => {
    const server = getServer('testnet');
    const url = (server as unknown as { serverURL: { toString(): string } }).serverURL.toString();
    expect(url).toContain(HORIZON_TESTNET_URL.replace('https://', ''));
  });

  it('Property 9: all NetworkType values produce distinct URLs', () => {
    const networks: NetworkType[] = ['mainnet', 'testnet'];
    fc.assert(
      fc.property(
        fc.constantFrom(...networks),
        (network) => {
          const server = getServer(network);
          const url = (server as unknown as { serverURL: { toString(): string } }).serverURL.toString();
          const expected = network === 'mainnet' ? HORIZON_MAINNET_URL : HORIZON_TESTNET_URL;
          expect(url).toContain(expected.replace('https://', ''));
        },
      ),
      { numRuns: 20 },
    );
  });
});
