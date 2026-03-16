/**
 * src/lib/quota.ts — Usage Quota Enforcement
 *
 * This is the core SaaS business logic — enforcing plan limits.
 * Every time an AI message is sent, we check if the organisation
 * has exceeded their monthly message quota.
 *
 * HOW IT WORKS:
 * 1. User sends a chat message via the widget
 * 2. /api/chat/route.ts calls checkQuota() BEFORE calling the AI
 * 3. If over quota → return 429 error with upgrade prompt
 * 4. If within quota → proceed with AI call
 * 5. After AI responds → call incrementUsage() to record it
 *
 * WHY DAILY LOGS INSTEAD OF A SINGLE COUNTER?
 * Storing a log entry per day (instead of a running total) lets us:
 * - Show daily usage charts in the analytics dashboard
 * - Reset monthly automatically (we SUM the current month's logs)
 * - Keep historical data for trend analysis
 */

import { db } from './db'

/**
 * checkQuota — Check if an org can send more messages this month
 * Returns { allowed: boolean, used: number, limit: number }
 */
export async function checkQuota(orgId: string): Promise<{
  allowed: boolean
  used: number
  limit: number
}> {
  // Get the org with its current plan limits
  const org = await db.organisation.findUnique({
    where: { id: orgId },
    include: { plan: true },
  })

  if (!org) return { allowed: false, used: 0, limit: 0 }

  const limit = org.plan.messagesPerMonth

  // Calculate the first day of the current month
  // We only count messages from the current billing period
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  // Sum all messages used this month by aggregating daily logs
  // This is more efficient than counting individual Message records
  const usageResult = await db.usageLog.aggregate({
    where: {
      orgId,
      date: { gte: startOfMonth },
    },
    _sum: { messagesCount: true },
  })

  const used = usageResult._sum.messagesCount ?? 0

  return {
    allowed: used < limit,
    used,
    limit,
  }
}

/**
 * incrementUsage — Record that one message was sent
 * Uses upsert: creates a daily log if it doesn't exist, increments if it does
 */
export async function incrementUsage(
  orgId: string,
  tokensUsed: number
): Promise<void> {
  // Truncate to today's date (no time component) for daily grouping
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // upsert = INSERT ... ON CONFLICT DO UPDATE
  // This is atomic — safe even if two messages arrive simultaneously
  await db.usageLog.upsert({
    where: {
      orgId_date: { orgId, date: today },
    },
    update: {
      // Increment both counters
      messagesCount: { increment: 1 },
      tokensUsed: { increment: tokensUsed },
    },
    create: {
      orgId,
      date: today,
      messagesCount: 1,
      tokensUsed,
    },
  })
}