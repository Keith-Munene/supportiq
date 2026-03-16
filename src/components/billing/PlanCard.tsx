/**
 * src/components/billing/PlanCard.tsx — Subscription Plan Card
 *
 * Displays a single pricing plan with features list.
 * Highlights the current plan and shows upgrade/downgrade buttons.
 */

import { Check, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Plan } from '@/types'

interface PlanCardProps {
  plan: Plan
  isCurrentPlan: boolean
  onSelect: (planId: string) => void
  loading?: boolean
}

export default function PlanCard({
  plan,
  isCurrentPlan,
  onSelect,
  loading,
}: PlanCardProps) {
  const isPro        = plan.name === 'Pro'
  const isFree       = plan.name === 'Free'
  const isEnterprise = plan.name === 'Enterprise'

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: isPro
        ? '1px solid var(--accent-border)'
        : '1px solid var(--border)',
      borderRadius: 'var(--radius-xl)',
      padding: '28px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      position: 'relative',
      boxShadow: isPro ? '0 0 30px rgba(59,130,246,0.08)' : 'none',
    }}>

      {/* "Most Popular" badge on Pro plan */}
      {isPro && (
        <div style={{
          position: 'absolute',
          top: '-12px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--accent)',
          color: '#fff',
          fontSize: '11px',
          fontWeight: 700,
          padding: '3px 12px',
          borderRadius: '999px',
          whiteSpace: 'nowrap',
        }}>
          MOST POPULAR
        </div>
      )}

      {/* Plan name + price */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px',
        }}>
          {isPro && <Zap size={16} color="var(--accent)" />}
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {plan.name}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
          <span style={{
            fontSize: '36px',
            fontWeight: 800,
            color: 'var(--text-primary)',
            letterSpacing: '-0.03em',
          }}>
            ${plan.price}
          </span>
          {!isFree && (
            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/month</span>
          )}
          {isFree && (
            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>forever</span>
          )}
        </div>
      </div>

      {/* Features list */}
      <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px', listStyle: 'none' }}>
        {plan.features.map((feature, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <Check size={14} color="var(--success)" style={{ flexShrink: 0 }} />
            {feature}
          </li>
        ))}
      </ul>

      {/* CTA button */}
      {isCurrentPlan ? (
        <div style={{
          padding: '10px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--text-muted)',
        }}>
          Current Plan
        </div>
      ) : (
        <Button
          variant={isPro ? 'primary' : 'secondary'}
          onClick={() => onSelect(plan.id)}
          loading={loading}
        >
          {isFree ? 'Downgrade to Free' : `Upgrade to ${plan.name}`}
        </Button>
      )}
    </div>
  )
}