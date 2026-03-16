/**
 * src/app/api/admin/stats/route.ts — Admin: System-Wide Stats
 *
 * GET /api/admin/stats
 *
 * Returns platform-wide metrics for the admin dashboard:
 * - Total users, orgs, active subscriptions
 * - MRR (Monthly Recurring Revenue)
 * - Total AI messages processed
 * - New users this month
 *
 * MRR is the most important SaaS business metric.
 * It tells you how much revenue to expect each month.
 */

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // @ts-ignore
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    // Run all aggregation queries in parallel
    const [
      totalUsers,
      totalOrgs,
      activeSubscriptions,
      newUsersThisMonth,
      totalMessages,
      plans,
    ] = await Promise.all([
      db.user.count(),
      db.organisation.count(),

      // Active subscriptions only (not canceled or past_due)
      db.subscription.count({
        where: { status: 'active' },
      }),

      // New users registered this calendar month
      db.user.count({
        where: { createdAt: { gte: startOfMonth } },
      }),

      // Total AI messages ever processed on the platform
      db.message.count({
        where: { role: 'assistant' },
      }),

      // Get all plans with their prices and subscriber counts
      // Used to calculate MRR
      db.plan.findMany({
        where: { price: { gt: 0 } }, // Exclude free plan
        include: {
          _count: {
            select: {
              // Count orgs on each paid plan that have active subscriptions
              subscriptions: true,
            },
          },
        },
      }),
    ])

    // ── Calculate MRR ──
    // MRR = sum of (plan price × number of active subscribers on that plan)
    // This is a simplified calculation — real MRR would account for annual plans
    const mrrData = await db.subscription.groupBy({
      by: ['planId'],
      where: { status: 'active' },
      _count: { id: true },
    })

    let mrr = 0
    for (const group of mrrData) {
      const plan = plans.find(p => p.id === group.planId)
      if (plan) {
        mrr += plan.price * group._count.id
      }
    }

    return NextResponse.json({
      data: {
        totalUsers,
        totalOrgs,
        activeSubscriptions,
        mrr,
        totalMessages,
        newUsersThisMonth,
      },
    })

  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}