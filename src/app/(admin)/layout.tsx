/**
 * src/app/(admin)/layout.tsx — Admin Layout
 *
 * Wraps all admin pages.
 * Double-checks the user is both authenticated AND has admin role.
 * Renders the same dashboard sidebar — admins see the same nav
 * plus an additional admin link in the sidebar.
 */

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import Sidebar from '@/components/dashboard/Sidebar'
import styles from '../(dashboard)/layout.module.css'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) redirect('/login')

  // @ts-ignore — role is in JWT
  if (session.user.role !== 'admin') redirect('/dashboard')

  const org = await db.organisation.findUnique({
    where: { ownerId: session.user.id },
    include: { plan: true },
  })

  if (!org) redirect('/login')

  return (
    <div className={styles.shell}>
      <Sidebar
        orgName={org.name}
        planName={org.plan.name}
        userName={session.user.name ?? ''}
        userRole="admin"
      />
      <main className={styles.main}>{children}</main>
    </div>
  )
}