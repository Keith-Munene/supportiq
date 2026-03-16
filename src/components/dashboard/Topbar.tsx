/**
 * src/components/dashboard/Topbar.tsx — Dashboard Top Bar
 *
 * Shows the current page title and a breadcrumb on mobile.
 * Also displays the user's remaining quota as a quick indicator.
 * Used at the top of each dashboard page's content area.
 */

'use client'

import { usePathname } from 'next/navigation'
import { Zap } from 'lucide-react'
import styles from './Topbar.module.css'

// Map route paths to readable page titles
const PAGE_TITLES: Record<string, string> = {
  '/dashboard':               'Overview',
  '/dashboard/conversations': 'Conversations',
  '/dashboard/knowledge':     'Knowledge Base',
  '/dashboard/analytics':     'Analytics',
  '/dashboard/settings':      'Settings',
  '/dashboard/billing':       'Billing',
  '/admin':                   'Admin Panel',
}

interface TopbarProps {
  quotaUsed?: number
  quotaLimit?: number
}

export default function Topbar({ quotaUsed = 0, quotaLimit = 100 }: TopbarProps) {
  const pathname = usePathname()
  const title    = PAGE_TITLES[pathname] ?? 'Dashboard'
  const pct      = Math.round((quotaUsed / quotaLimit) * 100)

  return (
    <div className={styles.topbar}>
      <h1 className={styles.title}>{title}</h1>

      {/* Quick quota indicator */}
      <div className={styles.quota}>
        <Zap size={13} color={pct >= 80 ? 'var(--warning)' : 'var(--accent)'} />
        <span className={styles.quotaText}>
          {quotaUsed.toLocaleString()} / {quotaLimit.toLocaleString()} msgs
        </span>
        <div className={styles.quotaBar}>
          <div
            className={styles.quotaFill}
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: pct >= 90
                ? 'var(--danger)'
                : pct >= 70
                  ? 'var(--warning)'
                  : 'var(--accent)',
            }}
          />
        </div>
      </div>
    </div>
  )
}