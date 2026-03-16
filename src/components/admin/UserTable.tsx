/**
 * src/components/admin/UserTable.tsx
 *
 * Reusable data table for displaying users in the admin panel.
 * Shows name, email, organisation, plan, subscription status, and join date.
 * Supports pagination via props — parent controls the current page.
 */

import { Badge } from '@/components/ui/Button'
import styles from './UserTable.module.css'

interface AdminUser {
  id:        string
  name:      string
  email:     string
  role:      string
  createdAt: string
  ownedOrg?: {
    name:         string
    plan:         { name: string; price: number }
    subscription?: { status: string }
  }
}

interface Props {
  users:      AdminUser[]
  page:       number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function UserTable({ users, page, totalPages, onPageChange }: Props) {
  if (users.length === 0) {
    return (
      <div className={styles.empty}>No users found.</div>
    )
  }

  return (
    <div className={styles.wrapper}>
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
                {/* User cell */}
                <td>
                  <div className={styles.userCell}>
                    <div className={styles.avatar}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className={styles.userName}>{user.name}</div>
                      <div className={styles.userEmail}>{user.email}</div>
                    </div>
                  </div>
                </td>

                {/* Org */}
                <td>
                  <span className={styles.orgName}>
                    {user.ownedOrg?.name ?? '—'}
                  </span>
                </td>

                {/* Plan */}
                <td>
                  <Badge variant={
                    user.ownedOrg?.plan.name === 'Enterprise' ? 'warning' :
                    user.ownedOrg?.plan.name === 'Pro'        ? 'blue'    : 'default'
                  }>
                    {user.ownedOrg?.plan.name ?? 'Free'}
                  </Badge>
                </td>

                {/* Subscription status */}
                <td>
                  {user.ownedOrg?.subscription ? (
                    <Badge variant={
                      user.ownedOrg.subscription.status === 'active'   ? 'success' :
                      user.ownedOrg.subscription.status === 'past_due' ? 'danger'  : 'default'
                    }>
                      {user.ownedOrg.subscription.status}
                    </Badge>
                  ) : (
                    <span className={styles.none}>—</span>
                  )}
                </td>

                {/* Join date */}
                <td>
                  <span className={styles.date}>
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}
                  </span>
                </td>

                {/* Role */}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
          >
            ← Previous
          </button>
          <span className={styles.pageInfo}>
            Page {page} of {totalPages}
          </span>
          <button
            className={styles.pageBtn}
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}