/**
 * Truncates a Stellar public key to GBXX...Y123 format.
 * For any key of length >= 8, returns first 4 chars + '...' + last 4 chars.
 * Validates: Requirement 1.3, Property 1
 */
export function truncateAddress(address: string): string {
  if (address.length < 8) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

/**
 * Formats an ISO 8601 date string for display (e.g., "Jan 15, 2024, 02:32 PM").
 */
export function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString));
}

/**
 * Formats a balance string with up to 7 decimal places, trimming trailing zeros.
 * Validates: Requirement 2.2
 */
export function formatBalance(balance: string): string {
  return parseFloat(balance).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 7,
  });
}

/**
 * Attempts to decode a base64 string to UTF-8.
 * Returns the decoded string if valid UTF-8, otherwise returns the raw base64.
 * Validates: Requirement 6.3, Property 11
 */
export function decodeBase64(encoded: string): string {
  try {
    return decodeURIComponent(escape(atob(encoded)));
  } catch {
    return encoded;
  }
}

/**
 * Validates that a string is a valid Stellar public key (G… strkey format).
 * Must be exactly 56 characters and start with 'G' followed by base-32 chars (A-Z, 2-7).
 * Validates: Requirements 1.7, 1.8, Property 2
 */
export function isValidPublicKey(key: string): boolean {
  if (!key || key.trim().length === 0) return false;
  return /^G[A-Z2-7]{55}$/.test(key);
}
