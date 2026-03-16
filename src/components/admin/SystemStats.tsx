/**
 * src/components/admin/SystemStats.tsx
 *
 * Displays platform-wide KPI cards for the admin panel.
 * Receives pre-fetched stats as props — no data fetching here.
 *
 * Shows: total users, orgs, MRR, active subscriptions, total messages.
 */

import StatsCard from '@/components/dashboard/StatsCard'
import { Users, Building2, DollarSign, TrendingUp, MessageSquare } from 'lucide-react'
import { formatNumber } from '@/lib/utils'
import type { AdminStats } from '@/types'
import styles from './SystemStats.module.css'

interface Props {
  stats: AdminStats
}

export default function SystemStats({ stats }: Props) {
  return (
    <div className={styles.grid}>
      <StatsCard
        label="Total Users"
        value={formatNumber(stats.totalUsers)}
        icon={<Users size={16} />}
        trend={stats.newUsersThisMonth}
        trendLabel="new this month"
        color="var(--accent)"
      />
      <StatsCard
        label="Organisations"
        value={formatNumber(stats.totalOrgs)}
        icon={<Building2 size={16} />}
        color="var(--info)"
      />
      <StatsCard
        label="Monthly Revenue"
        value={`$${stats.mrr.toLocaleString()}`}
        icon={<DollarSign size={16} />}
        color="var(--success)"
      />
      <StatsCard
        label="Active Subscriptions"
        value={stats.activeSubscriptions}
        icon={<TrendingUp size={16} />}
        color="var(--warning)"
      />
      <StatsCard
        label="Total AI Messages"
        value={formatNumber(stats.totalMessages)}
        icon={<MessageSquare size={16} />}
        color="var(--info)"
      />
    </div>
  )
}