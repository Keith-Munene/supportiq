/**
 * src/lib/db.ts — Prisma Database Client (Singleton)
 *
 * Next.js hot-reloads the server on every file save in development.
 * Without this singleton pattern, each reload creates a new database
 * connection — you'd exhaust PostgreSQL's connection pool very quickly.
 *
 * The fix: store the Prisma client on Node's global object.
 * The global object persists across hot reloads, so we reuse the
 * same connection instead of creating a new one each time.
 *
 * In production there are no hot reloads, but the pattern is harmless.
 */

import { PrismaClient } from '@prisma/client'

// Extend Node's global type to include our prisma property
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

// Reuse existing client if available, otherwise create a new one
export const db = globalThis.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

// Save to global in development so hot reloads reuse the same client
if (process.env.NODE_ENV !== 'production') globalThis.prisma = db