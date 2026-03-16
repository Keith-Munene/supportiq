/**
 * src/lib/utils.ts — Shared Helper Functions
 */

/**
 * cn() — Joins class names, filtering out falsy values
 * Usage: cn('base', isActive && 'active', hasError && 'error')
 */
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

/**
 * formatNumber — Formats large numbers with K/M suffix
 * e.g. 12500 → "12.5K", 1200000 → "1.2M"
 */
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

/**
 * formatCurrency — Formats a number as USD
 * e.g. 2900 cents → "$29.00"
 */
export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

/**
 * generateSlug — Converts a name to a URL-safe slug
 * e.g. "Acme Corp!" → "acme-corp"
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')  // Remove special characters
    .replace(/\s+/g, '-')           // Spaces → hyphens
    .replace(/-+/g, '-')            // Multiple hyphens → single
    .trim()
}

/**
 * maskApiKey — Shows only the first 8 characters of an API key
 * e.g. "sq_live_abc123xyz" → "sq_live_••••••••"
 */
export function maskApiKey(key: string): string {
  return key.slice(0, 8) + '••••••••'
}

/**
 * getInitials — Gets initials from a full name
 * e.g. "Keith Munene" → "KM"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}