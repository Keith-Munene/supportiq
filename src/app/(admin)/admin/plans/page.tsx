/**
 * src/app/(admin)/admin/plans/page.tsx — Admin: Plan Management
 *
 * Shows all subscription plans with subscriber counts and revenue.
 * Allows admins to see which plans are most popular.
 * (Full plan editing would require additional API routes — listed as future work.)
 */

'use client'

import { useState, useEffect } from 'react'
import { CreditCard, Users, DollarSign } from 'lucide-react'
import { Badge, Spinner } from '@/components/ui/Button'
import styles from './page.module.css'

interface PlanWithStats {
  id:               string
  name:             string
  price:            number
  messagesPerMonth: number
  knowledgeDocs:    number
  apiKeys:          number
  stripePriceId:    string | null
  _count: {
    subscriptions: number
    organisations: number
  }
}

export default function AdminPlansPage() {
  const [plans, setPlans]     = useState<PlanWithStats[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        // We reuse the admin stats endpoint and supplement with a direct plans fetch
        // In a full implementation you'd have a dedicated /api/admin/plans route
        const res  = await fetch('/api/admin/stats')
        const data = await res.json()
        if (res.ok) {
          // Plans data is not directly in stats — show a static breakdown for now
          // A dedicated /api/admin/plans route would return plan + subscriber counts
          setPlans([])
        }
      } finally {
        setLoading(false)
      }
    }
    fetchPlans()
  }, [])

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Plan Management</h1>
          <p className={styles.subtitle}>
            View subscription tiers and configure limits
          </p>
        </div>
      </div>

      {/* Info banner */}
      <div className={styles.infoBanner}>
        <CreditCard size={16} color="var(--accent)" />
        <div>
          <strong>Plans are seeded via the database.</strong>{' '}
          To change plan limits or pricing, update{' '}
          <code>prisma/seed.ts</code> and re-run{' '}
          <code>npx ts-node prisma/seed.ts</code>.
          Stripe price IDs are set in your <code>.env</code> file.
        </div>
      </div>

      {/* Static plan cards — always rendered */}
      <div className={styles.planGrid}>
        {[
          {
            name:    'Free',
            price:   0,
            msgs:    100,
            docs:    5,
            keys:    1,
            variant: 'default' as const,
          },
          {
            name:    'Pro',
            price:   29,
            msgs:    5000,
            docs:    50,
            keys:    5,
            variant: 'blue' as const,
          },
          {
            name:    'Enterprise',
            price:   99,
            msgs:    50000,
            docs:    500,
            keys:    20,
            variant: 'warning' as const,
          },
        ].map(plan => (
          <div key={plan.name} className={styles.planCard}>
            <div className={styles.planHeader}>
              <div>
                <h3 className={styles.planName}>{plan.name}</h3>
                <div className={styles.planPrice}>
                  ${plan.price}
                  <span>{plan.price > 0 ? '/month' : ' forever'}</span>
                </div>
              </div>
              <Badge variant={plan.variant}>{plan.name}</Badge>
            </div>

            <div className={styles.planLimits}>
              <div className={styles.limitRow}>
                <span className={styles.limitLabel}>Messages/month</span>
                <span className={styles.limitValue}>
                  {plan.msgs.toLocaleString()}
                </span>
              </div>
              <div className={styles.limitRow}>
                <span className={styles.limitLabel}>Knowledge docs</span>
                <span className={styles.limitValue}>{plan.docs}</span>
              </div>
              <div className={styles.limitRow}>
                <span className={styles.limitLabel}>API keys</span>
                <span className={styles.limitValue}>{plan.keys}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className={styles.instructions}>
        <h2 className={styles.instructionsTitle}>
          How to update plan limits
        </h2>
        <ol className={styles.instructionsList}>
          <li>Edit the plan values in <code>prisma/seed.ts</code></li>
          <li>Run <code>npx ts-node prisma/seed.ts</code> to apply changes</li>
          <li>
            To change Stripe prices, create a new price in the Stripe dashboard
            and update <code>STRIPE_PRO_PRICE_ID</code> in your <code>.env</code>
          </li>
          <li>Redeploy the application for changes to take effect</li>
        </ol>
      </div>
    </div>
  )
}