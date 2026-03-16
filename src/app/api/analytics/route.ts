/**
 * src/app/api/analytics/route.ts — Analytics Data
 *
 * GET /api/analytics?period=30d
 *
 * Returns usage metrics for the analytics dashboard:
 * - Total conversations, messages, tokens
 * - Average satisfaction score
 * - Resolution rate
 * - Daily usage breakdown for the chart
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    // Parse period from query string — default to 30 days
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') ?? '30d'
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30

    // Calculate the start date for the period
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    startDate.setHours(0, 0, 0, 0)

    // ── Run all queries in parallel for performance ──
    // Promise.all fires all queries simultaneously instead of sequentially
    const [
      totalConversations,
      resolvedConversations,
      satisfactionData,
      dailyUsage,
      totalMessages,
    ] = await Promise.all([
      // Total conversations in period
      db.conversation.count({
        where: { orgId: org.id, createdAt: { gte: startDate } },
      }),

      // Resolved conversations for resolution rate
      db.conversation.count({
        where: { orgId: org.id, status: 'resolved', createdAt: { gte: startDate } },
      }),

      // Average satisfaction score from rated conversations
      db.conversation.aggregate({
        where: {
          orgId: org.id,
          satisfaction: { not: null },
          createdAt: { gte: startDate },
        },
        _avg: { satisfaction: true },
        _count: { satisfaction: true },
      }),

      // Daily usage logs for the chart
      db.usageLog.findMany({
        where: { orgId: org.id, date: { gte: startDate } },
        orderBy: { date: 'asc' },
      }),

      // Total AI messages sent
      db.message.count({
        where: {
          role: 'assistant',
          conversation: { orgId: org.id },
          createdAt: { gte: startDate },
        },
      }),
    ])

    // ── Compute totals from daily logs ──
    const totalTokens = dailyUsage.reduce((sum, log) => sum + log.tokensUsed, 0)

    // ── Build daily data for the chart ──
    // Fill in days with no activity so the chart shows 0 instead of gaps
    const dailyMap = new Map(
      dailyUsage.map(log => [
        log.date.toISOString().split('T')[0],
        { messages: log.messagesCount, tokens: log.tokensUsed },
      ])
    )

    const chartData = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateKey = d.toISOString().split('T')[0]
      const dayData = dailyMap.get(dateKey)
      chartData.push({
        date: dateKey,
        messages: dayData?.messages ?? 0,
        tokens: dayData?.tokens ?? 0,
        conversations: 0, // Would need a separate query — simplified here
      })
    }

    return NextResponse.json({
      data: {
        totalConversations,
        totalMessages,
        totalTokensUsed: totalTokens,
        avgSatisfaction: satisfactionData._avg.satisfaction,
        resolvedRate: totalConversations > 0
          ? (resolvedConversations / totalConversations) * 100
          : 0,
        dailyUsage: chartData,
      },
    })

  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}