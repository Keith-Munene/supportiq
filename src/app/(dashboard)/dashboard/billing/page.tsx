/**
 * src/app/(dashboard)/billing/page.tsx — Billing & Subscription
 *
 * Shows:
 * - Current plan and usage
 * - Available plans with upgrade/downgrade buttons
 * - Link to Stripe customer portal for invoice management
 *
 * When user clicks "Upgrade":
 * 1. We call POST /api/billing/create-checkout
 * 2. Get back a Stripe checkout URL
 * 3. Redirect user to that URL
 * 4. Stripe processes payment and redirects back here
 * 5. Stripe webhook updates the database in the background
 */

'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import PlanCard from '@/components/billing/PlanCard'
import UsageBar from '@/components/billing/UsageBar'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { ExternalLink, CreditCard } from 'lucide-react'
import type { Plan } from '@/types'
import styles from './page.module.css'

// Hardcoded plan definitions
// In production these would come from the database via an API call
const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    messagesPerMonth: 100,
    knowledgeDocs: 5,
    apiKeys: 1,
    features: [
      '100 AI messages/month',
      '5 knowledge documents',
      '1 API key',
      'Basic analytics',
      'Community support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    messagesPerMonth: 5000,
    knowledgeDocs: 50,
    apiKeys: 5,
    features: [
      '5,000 AI messages/month',
      '50 knowledge documents',
      '5 API keys',
      'Advanced analytics',
      'Priority support',
      'Custom widget branding',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    messagesPerMonth: 50000,
    knowledgeDocs: 500,
    apiKeys: 20,
    features: [
      '50,000 AI messages/month',
      '500 knowledge documents',
      '20 API keys',
      'Full analytics suite',
      'Dedicated support',
      'SLA guarantee',
      'Custom AI training',
    ],
  },
]

export default function BillingPage() {
  const searchParams   = useSearchParams()
  const [usage, setUsage]           = useState({ used: 0, limit: 100 })
  const [currentPlan, setCurrentPlan] = useState<string>('Free')
  const [loading, setLoading]       = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  // Show success/cancel toasts from Stripe redirect
  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('Subscription updated successfully!')
    }
    if (searchParams.get('canceled') === 'true') {
      toast.error('Checkout cancelled.')
    }
  }, [searchParams])

  // Fetch current plan and usage
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res  = await fetch('/api/analytics?period=30d')
        const data = await res.json()
        // Usage data from quota check would go here in full implementation
        setDataLoading(false)
      } catch {
        setDataLoading(false)
      }
    }
    fetchData()
  }, [])

  // Handle plan selection — redirects to Stripe checkout
  const handleSelectPlan = async (planId: string) => {
    const plan = PLANS.find(p => p.id === planId)
    if (!plan || plan.name === currentPlan) return

    // Free plan doesn't go through Stripe
    if (plan.name === 'Free') {
      toast('To downgrade, please contact support.')
      return
    }

    setLoading(planId)
    try {
      const res  = await fetch('/api/billing/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to start checkout')
        return
      }

      // Redirect to Stripe's hosted checkout page
      window.location.href = data.url
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  // Open Stripe customer portal
  const handlePortal = async () => {
    setPortalLoading(true)
    try {
      const res  = await fetch('/api/billing/portal', { method: 'POST' })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to open billing portal')
        return
      }

      window.location.href = data.url
    } catch {
      toast.error('Something went wrong')
    } finally {
      setPortalLoading(false)
    }
  }

  if (dataLoading) {
    return (
      <div className={styles.loading}>
        <Spinner size={24} />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Billing & Plans</h1>
          <p className={styles.subtitle}>
            Manage your subscription and usage limits
          </p>
        </div>
        {/* Portal button — manage invoices and payment method */}
        <Button
          variant="secondary"
          onClick={handlePortal}
          loading={portalLoading}
        >
          <CreditCard size={15} />
          Manage Billing
          <ExternalLink size={13} />
        </Button>
      </div>

      {/* Current usage */}
      <div className={styles.usageCard}>
        <h2 className={styles.sectionTitle}>Current Usage</h2>
        <div className={styles.usageBars}>
          <UsageBar
            label="AI Messages"
            used={usage.used}
            limit={usage.limit}
          />
        </div>
      </div>

      {/* Plan comparison */}
      <div>
        <h2 className={styles.sectionTitle} style={{ marginBottom: '20px' }}>
          Choose Your Plan
        </h2>
        <div className={styles.planGrid}>
          {PLANS.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={currentPlan === plan.name}
              onSelect={handleSelectPlan}
              loading={loading === plan.id}
            />
          ))}
        </div>
      </div>

      {/* FAQ note */}
      <div className={styles.note}>
        <p>
          💳 Payments are processed securely by Stripe.
          Upgrade, downgrade, or cancel anytime via the billing portal.
          All plans include a 14-day money-back guarantee.
        </p>
      </div>
    </div>
  )
}