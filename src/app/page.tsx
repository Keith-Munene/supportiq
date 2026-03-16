/**
 * src/app/page.tsx — Landing Page
 *
 * The marketing page shown to visitors who aren't logged in.
 * If the user IS logged in, we redirect them straight to the dashboard.
 *
 * A SERVER COMPONENT — the session check and redirect happen
 * server-side before any HTML is sent to the browser.
 */

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'
import {
  Zap, MessageSquare, BookOpen, BarChart2,
  Shield, ArrowRight, Check, Star,
} from 'lucide-react'
import styles from './page.module.css'

export default async function LandingPage() {
  // Logged-in users go straight to dashboard
  const session = await getServerSession(authOptions)
  if (session?.user?.id) redirect('/dashboard')

  const features = [
    { icon: <MessageSquare size={20} />, title: 'AI-Powered Chat', desc: 'Claude AI answers customer questions 24/7 using your knowledge base.' },
    { icon: <BookOpen size={20} />,      title: 'Knowledge Base',   desc: 'Upload your docs and FAQs. The AI learns your business instantly.' },
    { icon: <BarChart2 size={20} />,     title: 'Analytics',        desc: 'Track conversations, satisfaction scores, and token usage in real time.' },
    { icon: <Shield size={20} />,        title: 'Secure & Private',  desc: 'API key authentication. Your data stays in your database.' },
  ]

  const plans = [
    { name: 'Free',       price: '$0',  period: 'forever', msgs: '100 messages/mo',   highlight: false },
    { name: 'Pro',        price: '$29', period: '/month',   msgs: '5,000 messages/mo', highlight: true  },
    { name: 'Enterprise', price: '$99', period: '/month',   msgs: '50,000 messages/mo',highlight: false },
  ]

  return (
    <div className={styles.page}>
      {/* Navbar */}
      <header className={styles.navbar}>
        <div className={styles.navInner}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}><Zap size={16} /></div>
            <span className={styles.logoText}>SupportIQ</span>
          </div>
          <div className={styles.navLinks}>
            <Link href="/login"    className={styles.navLink}>Sign In</Link>
            <Link href="/register" className={styles.navCta}>Get Started Free</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <Star size={12} />
          AI Customer Support Platform
        </div>
        <h1 className={styles.heroHeadline}>
          Support your customers<br />
          <span className={styles.heroAccent}>24/7, automatically</span>
        </h1>
        <p className={styles.heroSub}>
          SupportIQ embeds an AI assistant trained on your knowledge base
          directly into your website. Instant answers, zero wait time, happy customers.
        </p>
        <div className={styles.heroCtas}>
          <Link href="/register" className={styles.ctaPrimary}>
            Start for free <ArrowRight size={16} />
          </Link>
          <Link href="/login" className={styles.ctaSecondary}>
            Sign in
          </Link>
        </div>
        <p className={styles.heroNote}>No credit card required · Free plan forever</p>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Everything you need</h2>
          <div className={styles.featureGrid}>
            {features.map((f, i) => (
              <div key={i} className={styles.featureCard}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className={styles.pricing}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Simple pricing</h2>
          <div className={styles.pricingGrid}>
            {plans.map((plan, i) => (
              <div
                key={i}
                className={`${styles.pricingCard} ${plan.highlight ? styles.pricingCardHighlight : ''}`}
              >
                {plan.highlight && (
                  <div className={styles.popularBadge}>Most Popular</div>
                )}
                <div className={styles.planName}>{plan.name}</div>
                <div className={styles.planPrice}>
                  {plan.price}
                  <span className={styles.planPeriod}>{plan.period}</span>
                </div>
                <div className={styles.planMsgs}>{plan.msgs}</div>
                <Link
                  href="/register"
                  className={plan.highlight ? styles.ctaPrimary : styles.ctaSecondary}
                  style={{ marginTop: '16px', display: 'flex', justifyContent: 'center' }}
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} SupportIQ — Built with Next.js, TypeScript & Claude AI</p>
      </footer>
    </div>
  )
}