/**
 * src/components/landing/Navbar.tsx — Landing Page Navigation
 *
 * Fixed top navbar for the marketing/landing page.
 * Becomes opaque with backdrop blur after the user scrolls down.
 * Shows Sign In + Get Started CTA buttons.
 */

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Zap } from 'lucide-react'
import styles from './Navbar.module.css'

export default function LandingNavbar() {
  // Track scroll position to change navbar appearance
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <div className={styles.logoIcon}><Zap size={16} /></div>
          <span className={styles.logoText}>SupportIQ</span>
        </Link>

        {/* Nav links */}
        <nav className={styles.nav}>
          <a href="#features" className={styles.navLink}>Features</a>
          <a href="#pricing"  className={styles.navLink}>Pricing</a>
        </nav>

        {/* Auth CTAs */}
        <div className={styles.ctas}>
          <Link href="/login"    className={styles.signIn}>Sign In</Link>
          <Link href="/register" className={styles.getStarted}>Get Started Free</Link>
        </div>
      </div>
    </header>
  )
}