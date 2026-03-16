/**
 * src/components/dashboard/Sidebar.tsx — Dashboard Navigation Sidebar
 *
 * Fixed sidebar with navigation links.
 * Uses usePathname() to highlight the active route.
 * Shows the user's org name and plan badge at the top.
 * Logout button at the bottom.
 */

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard, MessageSquare, BookOpen,
  BarChart2, Settings, CreditCard, LogOut,
  Zap, Shield, Users,} from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './Sidebar.module.css'

// Navigation items — each maps to a dashboard page
const NAV_ITEMS = [
  { href: '/dashboard',               label: 'Overview',       icon: <LayoutDashboard size={16} /> },
  { href: '/dashboard/conversations', label: 'Conversations',  icon: <MessageSquare size={16} /> },
  { href: '/dashboard/knowledge',     label: 'Knowledge Base', icon: <BookOpen size={16} /> },
  { href: '/dashboard/analytics',     label: 'Analytics',      icon: <BarChart2 size={16} /> },
  { href: '/dashboard/settings',      label: 'Settings',       icon: <Settings size={16} /> },
  { href: '/dashboard/billing',       label: 'Billing',        icon: <CreditCard size={16} /> },
]

interface Props {
  orgName: string
  planName: string
  userName: string
  userRole: string
}

export default function Sidebar({ orgName, planName, userName, userRole }: Props) {
  const pathname = usePathname()

  return (
    <aside className={styles.sidebar}>
      {/* Logo + org name */}
      <div className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}><Zap size={16} /></div>
          <span className={styles.logoText}>SupportIQ</span>
        </div>
        <div className={styles.orgName}>{orgName}</div>
        <span className={styles.planBadge}>{planName}</span>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              styles.navItem,
              pathname === item.href && styles.navItemActive
            )}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
          </Link>
        ))}

        {/* Admin link — only shown to admin users */}
       {userRole === 'admin' && (
  <>
    <div className={styles.divider} />
    <Link href="/admin" className={cn(styles.navItem, styles.adminItem, pathname === '/admin' ? styles.navItemActive : '')}>
      <span className={styles.navIcon}><Shield size={16} /></span>
      Admin Overview
    </Link>
    <Link href="/admin/users" className={cn(styles.navItem, styles.adminItem, pathname === '/admin/users' ? styles.navItemActive : '')}>
      <span className={styles.navIcon}><Users size={16} /></span>
      All Users
    </Link>
    <Link href="/admin/plans" className={cn(styles.navItem, styles.adminItem, pathname === '/admin/plans' ? styles.navItemActive : '')}>
      <span className={styles.navIcon}><CreditCard size={16} /></span>
      Plans
    </Link>
  </>
)}
      </nav>

      {/* User profile + logout */}
      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className={styles.userName}>{userName}</span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className={styles.logoutBtn}
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}