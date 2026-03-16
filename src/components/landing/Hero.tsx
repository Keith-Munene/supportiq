/**
 * src/components/landing/Hero.tsx — Landing Page Hero Section
 *
 * Full-viewport hero with headline, subtext, and CTA buttons.
 * Dot-grid background texture with ambient glow for visual depth.
 */

import Link from 'next/link'
import { ArrowRight, Star } from 'lucide-react'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero}>
      {/* Background elements */}
      <div className={styles.grid}    aria-hidden="true" />
      <div className={styles.glow}    aria-hidden="true" />

      <div className={styles.content}>
        {/* Badge */}
        <div className={styles.badge}>
          <Star size={11} />
          AI Customer Support Platform
        </div>

        {/* Headline */}
        <h1 className={styles.headline}>
          Support your customers<br />
          <span className={styles.accent}>24/7, automatically</span>
        </h1>

        {/* Sub-headline */}
        <p className={styles.sub}>
          SupportIQ embeds an AI assistant trained on your knowledge base
          directly into your website. Instant answers, zero wait time, happy customers.
        </p>

        {/* CTA buttons */}
        <div className={styles.ctas}>
          <Link href="/register" className={styles.ctaPrimary}>
            Start for free <ArrowRight size={16} />
          </Link>
          <Link href="/login" className={styles.ctaSecondary}>
            Sign in
          </Link>
        </div>

        <p className={styles.note}>
          No credit card required · Free plan forever
        </p>
      </div>
    </section>
  )
}