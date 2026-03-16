/**
 * src/app/(dashboard)/analytics/page.tsx — Analytics Dashboard
 *
 * Visualises usage data with:
 * - Summary stat cards (total conversations, messages, satisfaction)
 * - Bar chart of daily messages — built with pure SVG (no chart library needed)
 * - Resolution rate
 * - Period selector (7d / 30d / 90d)
 *
 * The SVG bar chart is a great talking point in interviews —
 * it shows you understand how charting libraries work under the hood.
 */

'use client'

import { useState, useEffect } from 'react'
import { BarChart2, MessageSquare, ThumbsUp, CheckCircle } from 'lucide-react'
import StatsCard from '@/components/dashboard/StatsCard'
import { Spinner } from '@/components/ui/Button'
import { formatNumber } from '@/lib/utils'
import type { AnalyticsData } from '@/types'
import styles from './page.module.css'

// ── SVG Bar Chart ──
// A simple bar chart built with raw SVG — no D3 or chart library needed
// for this level of complexity. Shows daily message counts.
function BarChart({ data }: { data: Array<{ date: string; messages: number }> }) {
  const maxVal = Math.max(...data.map(d => d.messages), 1)
  const chartH = 120
  const barW   = Math.max(4, Math.floor(500 / data.length) - 4)

  return (
    <div style={{ overflowX: 'auto', paddingBottom: '4px' }}>
      <svg
        width="100%"
        height={chartH + 40}
        viewBox={`0 0 ${Math.max(500, data.length * (barW + 4))} ${chartH + 40}`}
        preserveAspectRatio="none"
      >
        {data.map((d, i) => {
          const barH = Math.max(2, (d.messages / maxVal) * chartH)
          const x    = i * (barW + 4)
          const y    = chartH - barH

          return (
            <g key={d.date}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={2}
                fill={d.messages > 0 ? 'var(--accent)' : 'var(--bg-overlay)'}
                opacity={d.messages > 0 ? 0.8 : 1}
              />
              {/* Value label on hover — using title for simplicity */}
              <title>{d.date}: {d.messages} messages</title>

              {/* Date label — every 7th day to avoid crowding */}
              {i % 7 === 0 && (
                <text
                  x={x + barW / 2}
                  y={chartH + 20}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-mono)"
                >
                  {new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// ── Period selector options ──
const PERIODS = [
  { label: '7 days',  value: '7d'  },
  { label: '30 days', value: '30d' },
  { label: '90 days', value: '90d' },
]

export default function AnalyticsPage() {
  const [period, setPeriod]     = useState('30d')
  const [data, setData]         = useState<AnalyticsData | null>(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      try {
        const res  = await fetch(`/api/analytics?period=${period}`)
        const json = await res.json()
        if (res.ok) setData(json.data)
      } catch {
        // Silent fail — show empty state
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [period]) // Re-fetch when period changes

  return (
    <div className={styles.page}>
      {/* Header + period selector */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics</h1>
          <p className={styles.subtitle}>Usage metrics for your AI support assistant</p>
        </div>
        <div className={styles.periodTabs}>
          {PERIODS.map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`${styles.periodBtn} ${period === p.value ? styles.periodBtnActive : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingState}><Spinner size={24} /></div>
      ) : !data ? (
        <div className={styles.empty}>No data available yet.</div>
      ) : (
        <>
          {/* Stats cards */}
          <div className={styles.statsGrid}>
            <StatsCard
              label="Total Conversations"
              value={formatNumber(data.totalConversations)}
              icon={<MessageSquare size={16} />}
              color="var(--accent)"
            />
            <StatsCard
              label="AI Messages Sent"
              value={formatNumber(data.totalMessages)}
              icon={<BarChart2 size={16} />}
              color="var(--success)"
            />
            <StatsCard
              label="Resolution Rate"
              value={`${data.resolvedRate.toFixed(0)}%`}
              icon={<CheckCircle size={16} />}
              color="var(--info)"
            />
            <StatsCard
              label="Avg Satisfaction"
              value={data.avgSatisfaction
                ? `${data.avgSatisfaction.toFixed(1)} / 5`
                : 'N/A'
              }
              icon={<ThumbsUp size={16} />}
              color="var(--warning)"
            />
          </div>

          {/* Bar chart */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h2 className={styles.chartTitle}>Daily Messages</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Hover bars for details
              </span>
            </div>

            {data.dailyUsage.length > 0 ? (
              <BarChart data={data.dailyUsage} />
            ) : (
              <div className={styles.empty} style={{ padding: '40px 0' }}>
                No messages in this period
              </div>
            )}
          </div>

          {/* Tokens usage note */}
          <div className={styles.tokenNote}>
            <span>Total tokens consumed this period:</span>
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {data.totalTokensUsed.toLocaleString()}
            </strong>
          </div>
        </>
      )}
    </div>
  )
}