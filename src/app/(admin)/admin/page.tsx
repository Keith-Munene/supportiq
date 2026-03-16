/**
 * src/app/(admin)/admin/page.tsx — Admin Dashboard
 *
 * Only accessible to users with role === "admin".
 * Shows system-wide metrics:
 * - Total users, orgs, MRR
 * - User table with plan info
 *
 * 
 */

'use client'

import { useState, useEffect } from 'react'
import { Users, Building2, DollarSign, MessageSquare, TrendingUp, Search } from 'lucide-react'
import StatsCard from '@/components/dashboard/StatsCard'
import { Spinner, Badge } from '@/components/ui/Button'
import { formatNumber } from '@/lib/utils'
import type { AdminStats } from '@/types'
import styles from './page.module.css'

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  ownedOrg?: {
    name: string
    plan: { name: string; price: number }
    subscription?: { status: string }
  }
}

export default function AdminPage() {
  const [stats, setStats]     = useState<AdminStats | null>(null)
  const [users, setUsers]     = useState<AdminUser[]>([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage]       = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [page, search])

  const fetchStats = async () => {
    try {
      const res  = await fetch('/api/admin/stats')
      const data = await res.json()
      if (res.ok) setStats(data.data)
    } catch {
      // Silently fail — user may not be admin
    }
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        ...(search && { search }),
      })
      const res  = await fetch(`/api/admin/users?${params}`)
      const data = await res.json()

      if (res.ok) {
        setUsers(data.data)
        setTotalPages(data.pagination.pages)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.adminBadge}>⚡ Admin Panel</div>
          <h1 className={styles.title}>System Overview</h1>
          <p className={styles.subtitle}>Platform-wide metrics and user management</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className={styles.statsGrid}>
          <StatsCard
            label="Total Users"
            value={formatNumber(stats.totalUsers)}
            icon={<Users size={16} />}
            trend={stats.newUsersThisMonth}
            trendLabel="this month"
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
      )}

      {/* User management table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h2 className={styles.tableTitle}>All Users</h2>

          {/* Search */}
          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search by name or email…"
              style={{ padding: '8px 12px 8px 34px', fontSize: '13px' }}
            />
          </div>
        </div>

        {loading ? (
          <div className={styles.loadingState}><Spinner /></div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Organisation</th>
                  <th>Plan</th>
                  <th>Subscription</th>
                  <th>Joined</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.userAvatar}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.userName}>{user.name}</div>
                          <div className={styles.userEmail}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {user.ownedOrg?.name ?? '—'}
                      </span>
                    </td>
                    <td>
                      <Badge variant={
                        user.ownedOrg?.plan.name === 'Enterprise' ? 'warning' :
                        user.ownedOrg?.plan.name === 'Pro'        ? 'blue'    : 'default'
                      }>
                        {user.ownedOrg?.plan.name ?? 'Free'}
                      </Badge>
                    </td>
                    <td>
                      {user.ownedOrg?.subscription ? (
                        <Badge variant={
                          user.ownedOrg.subscription.status === 'active'   ? 'success' :
                          user.ownedOrg.subscription.status === 'past_due' ? 'danger'  : 'default'
                        }>
                          {user.ownedOrg.subscription.status}
                        </Badge>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <Badge variant={user.role === 'admin' ? 'warning' : 'default'}>
                        {user.role}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className={styles.pageBtn}
            >
              ← Previous
            </button>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className={styles.pageBtn}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}