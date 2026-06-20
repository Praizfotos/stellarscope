import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';import * as fc from 'fast-check';
import { AccountDetails } from './AccountDetails';
import type { StellarAccount } from '../types';

// Arbitrary for a single signer
const signerArb = fc.record({
  key: fc.array(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.split('')), { minLength: 55, maxLength: 55 })
    .map((chars) => 'G' + chars.join('')),
  weight: fc.integer({ min: 0, max: 10 }),
});

// Arbitrary for a StellarAccount with at least 1 extra signer and 1 data entry
const accountArb: fc.Arbitrary<StellarAccount> = fc.record({
  publicKey: fc.constant('GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37'),
  balances: fc.constant([]),
  sequence: fc.constant('123456789'),
  subentryCount: fc.integer({ min: 0, max: 10 }),
  thresholds: fc.record({
    low: fc.integer({ min: 0, max: 255 }),
    med: fc.integer({ min: 0, max: 255 }),
    high: fc.integer({ min: 0, max: 255 }),
  }),
  signers: fc.array(signerArb, { minLength: 2, maxLength: 5 }),
  data: fc.dictionary(
    fc.string({ minLength: 1, maxLength: 20 }).filter((s) => /^[a-zA-Z0-9_-]+$/.test(s)),
    fc.constant(btoa('test-value')),
    { minKeys: 1, maxKeys: 3 },
  ),
});

// ---------------------------------------------------------------------------
// Property 3: AccountDetails rendering completeness
// ---------------------------------------------------------------------------
describe('AccountDetails', () => {
  it('Property 3: renders all three threshold values', () => {
    fc.assert(
      fc.property(accountArb, (account) => {
        const { unmount, container } = render(<AccountDetails account={account} />);
        // Use getAllByText since the same threshold value may appear more than once
        expect(container.textContent).toContain(String(account.thresholds.low));
        expect(container.textContent).toContain(String(account.thresholds.med));
        expect(container.textContent).toContain(String(account.thresholds.high));
        unmount();
      }),
      { numRuns: 20 },
    );
  });

  it('shows "No additional signers" when only the master key exists', () => {
    const account: StellarAccount = {
      publicKey: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      balances: [],
      sequence: '1',
      subentryCount: 0,
      thresholds: { low: 0, med: 0, high: 0 },
      signers: [{ key: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37', weight: 1 }],
      data: {},
    };
    render(<AccountDetails account={account} />);
    expect(screen.getByText(/no additional signers/i)).toBeTruthy();
  });

  it('shows "No data entries" when data is empty', () => {
    const account: StellarAccount = {
      publicKey: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      balances: [],
      sequence: '1',
      subentryCount: 0,
      thresholds: { low: 0, med: 0, high: 0 },
      signers: [{ key: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37', weight: 1 }],
      data: {},
    };
    render(<AccountDetails account={account} />);
    expect(screen.getByText(/no data entries/i)).toBeTruthy();
  });
});
