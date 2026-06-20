import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  truncateAddress,
  formatBalance,
  formatDate,
  decodeBase64,
  isValidPublicKey,
} from './formatters';

// ---------------------------------------------------------------------------
// Property 1: truncateAddress format correctness
// ---------------------------------------------------------------------------
describe('truncateAddress', () => {
  it('Property 1: first 4 chars match, last 4 chars match, separator is "..."', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8, maxLength: 100 }),
        (addr) => {
          const result = truncateAddress(addr);
          expect(result.slice(0, 4)).toBe(addr.slice(0, 4));
          expect(result.slice(-4)).toBe(addr.slice(-4));
          expect(result).toContain('...');
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns the input unchanged when length < 8', () => {
    expect(truncateAddress('GBXX')).toBe('GBXX');
    expect(truncateAddress('')).toBe('');
  });

  it('correctly truncates a real Stellar public key', () => {
    const key = 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37';
    expect(truncateAddress(key)).toBe('GDQP...4W37');
  });
});

// ---------------------------------------------------------------------------
// Property 2: isValidPublicKey accepts valid and rejects invalid keys
// ---------------------------------------------------------------------------
describe('isValidPublicKey', () => {
  const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  // Arbitrary that generates valid 56-char Stellar public keys (G + 55 base-32)
  const validKeyArb = fc
    .array(fc.constantFrom(...BASE32_CHARS.split('')), { minLength: 55, maxLength: 55 })
    .map((chars) => 'G' + chars.join(''));

  it('Property 2a: accepts valid 56-char G-prefixed base-32 keys', () => {
    fc.assert(
      fc.property(validKeyArb, (key) => {
        expect(isValidPublicKey(key)).toBe(true);
      }),
      { numRuns: 100 },
    );
  });

  it('Property 2b: rejects keys that are too short or too long', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 200 }).filter((n) => n !== 56),
        (len) => {
          const key = 'G' + 'A'.repeat(Math.max(0, len - 1));
          expect(isValidPublicKey(key)).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('rejects keys that do not start with G', () => {
    expect(isValidPublicKey('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')).toBe(false);
  });

  it('rejects empty and blank inputs', () => {
    expect(isValidPublicKey('')).toBe(false);
    expect(isValidPublicKey('   ')).toBe(false);
  });

  it('rejects keys with lowercase letters', () => {
    expect(isValidPublicKey('Gdqp2kpqgkihyjgxnuiyomharuarca7djt5fo2ffooky3b2wsqhg4w37')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Property 11: decodeBase64 round-trip
// ---------------------------------------------------------------------------
describe('decodeBase64', () => {
  it('Property 11: round-trips ASCII strings through base64 encoding', () => {
    fc.assert(
      fc.property(
        // Use ASCII printable chars to avoid encoding edge cases in btoa
        fc.string({ minLength: 0, maxLength: 200 }).filter((s) =>
          [...s].every((c) => c.charCodeAt(0) < 128),
        ),
        (original) => {
          const encoded = btoa(original);
          expect(decodeBase64(encoded)).toBe(original);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns raw base64 when the input cannot be decoded', () => {
    // Invalid base64 — should return the raw string unchanged
    const bad = '!!!not-valid-base64!!!';
    expect(decodeBase64(bad)).toBe(bad);
  });
});

// ---------------------------------------------------------------------------
// formatBalance examples
// ---------------------------------------------------------------------------
describe('formatBalance', () => {
  it('formats whole numbers without decimals', () => {
    expect(formatBalance('100.0000000')).toBe('100');
  });

  it('trims trailing zeros', () => {
    expect(formatBalance('1234.5600000')).toBe('1,234.56');
  });

  it('preserves up to 7 decimal places', () => {
    expect(formatBalance('0.0000001')).toBe('0.0000001');
  });
});

// ---------------------------------------------------------------------------
// formatDate examples
// ---------------------------------------------------------------------------
describe('formatDate', () => {
  it('returns a non-empty string for a valid ISO date', () => {
    const result = formatDate('2024-01-15T14:32:00Z');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('2024');
  });
});
