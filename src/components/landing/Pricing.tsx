/**
 * src/components/landing/Pricing.tsx — Pricing Section
 *
 * Displays all three plan tiers with features list and CTA.
 * Highlights the Pro plan as "Most Popular".
 */

import Link from 'next/link'
import { Check } from 'lucide-react'
import styles from './Pricing.module.css'

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: [
      '100 AI messages/month',
      '5 knowledge documents',
      '1 API key',
      'Basic analytics',
      'Community support',
    ],
    cta: 'Get started free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    features: [
      '5,000 AI messages/month',
      '50 knowledge documents',
      '5 API keys',
      'Advanced analytics',
      'Priority support',
      'Custom widget branding',
    ],
    cta: 'Start Pro trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '$99',
    period: '/month',
    features: [
      '50,000 AI messages/month',
      '500 knowledge documents',
      '20 API keys',
      'Full analytics suite',
      'Dedicated support',
      'SLA guarantee',
      'Custom AI training',
    ],
    cta: 'Contact us',
    highlight: false,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.title}>Simple, transparent pricing</h2>
        <p className={styles.sub}>Start free. Upgrade when you need more.</p>

        <div className={styles.grid}>
          {PLANS.map((plan, i) => (
            <div
              key={i}
              className={`${styles.card} ${plan.highlight ? styles.cardHighlight : ''}`}
            >
              {plan.highlight && (
                <div className={styles.popular}>Most Popular</div>
              )}

              <div className={styles.planName}>{plan.name}</div>
              <div className={styles.price}>
                {plan.price}
                <span className={styles.period}>{plan.period}</span>
              </div>

              <ul className={styles.features}>
                {plan.features.map((f, j) => (
                  <li key={j} className={styles.feature}>
                    <Check size={14} color="var(--success)" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className={plan.highlight ? styles.ctaHighlight : styles.cta}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}