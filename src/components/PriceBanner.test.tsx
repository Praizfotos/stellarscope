import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import * as fc from 'fast-check';
import * as useXlmPriceModule from '../hooks/useXlmPrice';
import { PriceBanner } from './PriceBanner';
import type { XlmPrice } from '../types';

function mockPrice(price: Partial<XlmPrice> & { isLoading?: boolean; isError?: boolean; isStale?: boolean }) {
  vi.spyOn(useXlmPriceModule, 'useXlmPrice').mockReturnValue({
    data: price.usd !== undefined
      ? { usd: price.usd, usd_24h_change: price.usd_24h_change ?? 0, last_updated_at: 1700000000 }
      : undefined,
    isLoading: price.isLoading ?? false,
    isError: price.isError ?? false,
    isStale: price.isStale ?? false,
    dataUpdatedAt: 1700000000000,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
}

// ---------------------------------------------------------------------------
// Property 8: Price change color reflects sign
// ---------------------------------------------------------------------------
describe('PriceBanner', () => {
  it('Property 8a: positive 24h change renders with green color class', () => {
    fc.assert(
      fc.property(fc.float({ min: Math.fround(0.001), max: Math.fround(100) }), (change) => {
        mockPrice({ usd: 0.12, usd_24h_change: change });
        const { container, unmount } = render(<PriceBanner />);
        const changeEl = container.querySelector('.text-emerald-400');
        expect(changeEl).not.toBeNull();
        unmount();
      }),
      { numRuns: 20 },
    );
  });

  it('Property 8b: negative 24h change renders with red color class', () => {
    fc.assert(
      fc.property(fc.float({ min: Math.fround(-100), max: Math.fround(-0.001) }), (change) => {
        mockPrice({ usd: 0.12, usd_24h_change: change });
        const { container, unmount } = render(<PriceBanner />);
        const changeEl = container.querySelector('.text-red-400');
        expect(changeEl).not.toBeNull();
        unmount();
      }),
      { numRuns: 20 },
    );
  });

  it('Property 8c: zero 24h change uses neutral color (no green/red)', () => {
    mockPrice({ usd: 0.12, usd_24h_change: 0 });
    const { container } = render(<PriceBanner />);
    expect(container.querySelector('.text-emerald-400')).toBeNull();
    expect(container.querySelector('.text-red-400')).toBeNull();
    expect(container.querySelector('.text-slate-400')).not.toBeNull();
  });

  it('renders loading skeleton when isLoading is true', () => {
    mockPrice({ isLoading: true });
    const { container } = render(<PriceBanner />);
    expect(container.querySelector('.animate-pulse')).not.toBeNull();
  });

  it('shows stale indicator when isStale is true', () => {
    mockPrice({ usd: 0.12, usd_24h_change: 1.5, isStale: true });
    const { container } = render(<PriceBanner />);
    expect(container.textContent).toContain('Stale');
  });

  it('formats price to 4 decimal places', () => {
    mockPrice({ usd: 0.123456, usd_24h_change: 0 });
    const { container } = render(<PriceBanner />);
    expect(container.textContent).toContain('$0.1235');
  });
});
