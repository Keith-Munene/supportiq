/**
 * src/components/landing/Features.tsx — Landing Features Section
 *
 * Showcases the four core product features in a responsive grid.
 * Each feature card has an icon, title, and description.
 */

import { MessageSquare, BookOpen, BarChart2, Shield } from 'lucide-react'
import styles from './Features.module.css'

const FEATURES = [
  {
    icon: <MessageSquare size={22} />,
    title: 'AI-Powered Chat',
    desc:  'Claude AI answers customer questions 24/7 using your own knowledge base documents.',
  },
  {
    icon: <BookOpen size={22} />,
    title: 'Knowledge Base',
    desc:  'Upload FAQs, product docs, and policies. The AI learns your business instantly.',
  },
  {
    icon: <BarChart2 size={22} />,
    title: 'Analytics Dashboard',
    desc:  'Track conversations, satisfaction scores, and token usage in real time.',
  },
  {
    icon: <Shield size={22} />,
    title: 'Secure & Private',
    desc:  'API key authentication per widget. Your conversation data stays in your database.',
  },
]

export default function Features() {
  return (
    <section id="features" className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.title}>Everything you need</h2>
        <p className={styles.sub}>
          A complete support platform — not just a chatbot.
        </p>

        <div className={styles.grid}>
          {FEATURES.map((f, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.icon}>{f.icon}</div>
              <h3 className={styles.cardTitle}>{f.title}</h3>
              <p className={styles.cardDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}