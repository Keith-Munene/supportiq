/**
 * src/app/(dashboard)/layout.tsx — Dashboard Shell
 *
 * This layout wraps ALL pages inside (dashboard)/.
 * It:
 * 1. Checks authentication — redirects to /login if not logged in
 * 2. Fetches the user's org and plan data
 * 3. Renders the Sidebar + main content area
 *
 * Being a Server Component, it runs on the server —
 * auth check and data fetch happen before any HTML is sent to the browser.
 */

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import Sidebar from '@/components/dashboard/Sidebar'
import styles from './layout.module.css'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Server-side auth check
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  // Fetch user's org with plan info
  const org = await db.organisation.findUnique({
    where: { ownerId: session.user.id },
    include: { plan: true },
  })

  // First-time user with no org — shouldn't happen after registration
  if (!org) redirect('/login')

  return (
    <div className={styles.shell}>
      <Sidebar
        orgName={org.name}
        planName={org.plan.name}
        userName={session.user.name ?? ''}
        // @ts-ignore — role is attached in auth callback
        userRole={session.user.role ?? 'user'}
      />
      <main className={styles.main}>
        {children}
      </main>
    </div>
  )
}