/**
 * src/app/(dashboard)/dashboard/page.tsx — Dashboard Overview
 *
 * The first page users see after logging in.
 * Shows key metrics, usage progress, and recent conversations.
 *
 * SERVER COMPONENT — data is fetched on the server before render.
 * No loading spinners needed for the initial stats.
 */

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { checkQuota } from '@/lib/quota'
import { formatNumber } from '@/lib/utils'
import StatsCard from '@/components/dashboard/StatsCard'
import UsageBar from '@/components/billing/UsageBar'
import {
  MessageSquare, BookOpen, Zap,
  TrendingUp, Clock, CheckCircle,
} from 'lucide-react'
import styles from './page.module.css'
import Link from 'next/link'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  // Fetch org with plan and recent data in parallel
  const org = await db.organisation.findUnique({
    where: { ownerId: session.user.id },
    include: { plan: true },
  })
  if (!org) redirect('/login')

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  // Run all data queries in parallel — faster than sequential
  const [quota, knowledgeCount, recentConversations, totalConversations] =
    await Promise.all([
      checkQuota(org.id),
      db.knowledgeDoc.count({ where: { orgId: org.id } }),
      db.conversation.findMany({
        where: { orgId: org.id },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: { _count: { select: { messages: true } } },
      }),
      db.conversation.count({ where: { orgId: org.id } }),
    ])

  return (
    <div className={styles.page}>
      {/* Page header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Overview</h1>
          <p className={styles.subtitle}>
            Welcome back — here's what's happening with {org.name}.
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className={styles.statsGrid}>
        <StatsCard
          label="Messages This Month"
          value={formatNumber(quota.used)}
          icon={<MessageSquare size={16} />}
          color="var(--accent)"
        />
        <StatsCard
          label="Total Conversations"
          value={formatNumber(totalConversations)}
          icon={<TrendingUp size={16} />}
          color="var(--success)"
        />
        <StatsCard
          label="Knowledge Documents"
          value={knowledgeCount}
          icon={<BookOpen size={16} />}
          color="var(--warning)"
        />
        <StatsCard
          label="Monthly Quota"
          value={`${Math.round((quota.used / quota.limit) * 100)}%`}
          icon={<Zap size={16} />}
          color="var(--info)"
        />
      </div>

      {/* Usage bar */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Monthly Usage</h2>
        <div style={{ marginTop: '16px' }}>
          <UsageBar
            label="AI Messages"
            used={quota.used}
            limit={quota.limit}
          />
        </div>
        <p className={styles.planNote}>
          You are on the <strong>{org.plan.name}</strong> plan.{' '}
          {org.plan.name === 'Free' && (
            <Link href="/dashboard/billing">Upgrade for more capacity →</Link>
          )}
        </p>
      </div>

      {/* Recent conversations */}
      <div className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className={styles.cardTitle}>Recent Conversations</h2>
          <Link href="/dashboard/conversations" style={{ fontSize: '13px', color: 'var(--accent)' }}>
            View all →
          </Link>
        </div>

        {recentConversations.length === 0 ? (
          <div className={styles.empty}>
            <MessageSquare size={32} opacity={0.3} />
            <p>No conversations yet.</p>
            <p style={{ fontSize: '13px' }}>
              Add an API key and embed the widget to start receiving messages.
            </p>
          </div>
        ) : (
          <div className={styles.conversationList}>
            {recentConversations.map(conv => (
              <Link
                key={conv.id}
                href={`/dashboard/conversations?id=${conv.id}`}
                className={styles.conversationRow}
              >
                <div className={styles.convIcon}>
                  <MessageSquare size={14} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    Session {conv.sessionId.slice(0, 12)}...
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', gap: '8px' }}>
                    <span>{conv._count.messages} messages</span>
                    <span>·</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Clock size={11} />
                      {new Date(conv.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: conv.status === 'resolved' ? 'rgba(34,197,94,0.1)' : 'rgba(59,130,246,0.1)',
                  color: conv.status === 'resolved' ? 'var(--success)' : 'var(--accent)',
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  {conv.status === 'resolved'
                    ? <><CheckCircle size={10} /> Resolved</>
                    : <><Clock size={10} /> Open</>
                  }
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}