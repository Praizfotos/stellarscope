import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { TransactionItem } from './TransactionItem';
import type { StellarTransaction } from '../types';

// Arbitrary for a valid StellarTransaction
const txArb: fc.Arbitrary<StellarTransaction> = fc.record({
  id: fc.stringMatching(/^[a-f0-9]{8,64}$/),
  type: fc.constantFrom('payment', 'create_account', 'change_trust', 'manage_sell_offer', 'transaction'),
  createdAt: fc.constant('2024-01-15T14:32:00Z'),
  sourceAccount: fc.constant('GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37'),
  memo: fc.option(fc.string({ minLength: 1, maxLength: 28 }), { nil: null }),
  operationCount: fc.integer({ min: 1, max: 10 }),
});

// ---------------------------------------------------------------------------
// Property 5: TransactionItem renders all required fields
// ---------------------------------------------------------------------------
describe('TransactionItem', () => {
  it('Property 5: renders type badge, truncated source account, and stellar.expert link', () => {
    fc.assert(
      fc.property(txArb, (tx) => {
        const { unmount, container } = render(
          <TransactionItem transaction={tx} network="mainnet" />,
        );
        // Type badge text is present (spaces instead of underscores)
        expect(container.textContent).toContain(tx.type.replace(/_/g, ' '));
        // Truncated source account
        expect(container.textContent).toContain('GDQP');
        expect(container.textContent).toContain('W37');
        // Stellar Expert link
        const link = container.querySelector('a');
        expect(link?.href).toContain(tx.id);
        expect(link?.href).toContain('stellar.expert');
        unmount();
      }),
      { numRuns: 30 },
    );
  });

  it('renders memo when present', () => {
    const tx: StellarTransaction = {
      id: 'abc123',
      type: 'payment',
      createdAt: '2024-01-15T14:32:00Z',
      sourceAccount: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      memo: 'Test payment memo',
      operationCount: 1,
    };
    render(<TransactionItem transaction={tx} network="mainnet" />);
    expect(screen.getByText('Test payment memo')).toBeTruthy();
  });

  it('does not render memo section when memo is null', () => {
    const tx: StellarTransaction = {
      id: 'abc123',
      type: 'payment',
      createdAt: '2024-01-15T14:32:00Z',
      sourceAccount: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      memo: null,
      operationCount: 1,
    };
    const { container } = render(<TransactionItem transaction={tx} network="mainnet" />);
    expect(container.textContent).not.toContain('Memo:');
  });

  it('uses testnet stellar.expert URL when network is testnet', () => {
    const tx: StellarTransaction = {
      id: 'abc123def456',
      type: 'payment',
      createdAt: '2024-01-15T14:32:00Z',
      sourceAccount: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      memo: null,
      operationCount: 1,
    };
    const { container } = render(<TransactionItem transaction={tx} network="testnet" />);
    const link = container.querySelector('a');
    expect(link?.href).toContain('testnet');
  });
});
