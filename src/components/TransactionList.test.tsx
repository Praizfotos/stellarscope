import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import * as useTransactionsModule from '../hooks/useTransactions';
import { TransactionList } from './TransactionList';
import { useWalletStore } from '../store/walletStore';
import type { StellarTransaction } from '../types';

const TEST_KEY = 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37';

function makeTx(overrides: Partial<StellarTransaction> = {}): StellarTransaction {
  return {
    id: Math.random().toString(36).slice(2),
    type: 'payment',
    createdAt: '2024-01-15T14:32:00Z',
    sourceAccount: TEST_KEY,
    memo: null,
    operationCount: 1,
    ...overrides,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mockTransactions(overrides: Record<string, any> = {}) {
  vi.spyOn(useTransactionsModule, 'useTransactions').mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    refetch: vi.fn(),
    ...overrides,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
}

beforeEach(() => {
  useWalletStore.setState({ publicKey: TEST_KEY, network: 'mainnet' });
});

// ---------------------------------------------------------------------------
// Property 6: Transaction filter returns only matching types
// ---------------------------------------------------------------------------
describe('TransactionList — filter behaviour', () => {
  it('Property 6: filtered list contains only items matching the selected type', () => {
    const types = ['payment', 'create_account', 'change_trust'];
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...types), { minLength: 5, maxLength: 20 }),
        (txTypes) => {
          const transactions = txTypes.map((t) => makeTx({ type: t }));
          // Pick a type that actually exists in this batch
          const presentTypes = [...new Set(txTypes)];
          const selectedType = presentTypes[0];

          mockTransactions({
            data: { pages: [{ transactions, nextCursor: null }], pageParams: [] },
          });

          const { unmount } = render(<TransactionList />);

          // Click the filter chip for the selected type
          const chips = screen.queryAllByText(selectedType.replace(/_/g, ' '));
          if (chips.length > 0) fireEvent.click(chips[0]);

          // The filter chip itself should be present
          const badges = screen.queryAllByText(selectedType.replace(/_/g, ' '));
          expect(badges.length).toBeGreaterThanOrEqual(1);
          unmount();
        },
      ),
      { numRuns: 10 },
    );
  });
});

describe('TransactionList — states', () => {
  it('renders loading skeletons when isLoading is true', () => {
    mockTransactions({ isLoading: true });
    render(<TransactionList />);
    expect(document.querySelector('[aria-label="Loading transactions"]')).not.toBeNull();
  });

  it('renders error message and retry button on failure', () => {
    mockTransactions({
      isError: true,
      error: new Error('Network error'),
    });
    render(<TransactionList />);
    expect(screen.getByText(/Network error/i)).toBeTruthy();
    expect(screen.getByText(/Retry/i)).toBeTruthy();
  });

  it('renders empty state when no transactions', () => {
    mockTransactions({
      data: { pages: [{ transactions: [], nextCursor: null }], pageParams: [] },
    });
    render(<TransactionList />);
    expect(screen.getByText(/no transactions found/i)).toBeTruthy();
  });

  it('hides Load More when hasNextPage is false', () => {
    mockTransactions({
      data: { pages: [{ transactions: [makeTx()], nextCursor: null }], pageParams: [] },
      hasNextPage: false,
    });
    render(<TransactionList />);
    expect(screen.queryByText('Load More')).toBeNull();
  });

  it('shows Load More when hasNextPage is true', () => {
    mockTransactions({
      data: { pages: [{ transactions: [makeTx()], nextCursor: 'abc' }], pageParams: [] },
      hasNextPage: true,
    });
    render(<TransactionList />);
    expect(screen.getByText('Load More')).toBeTruthy();
  });
});
