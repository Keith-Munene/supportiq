/**
 * src/components/dashboard/UsageChart.tsx
 *
 * Reusable SVG bar chart for daily usage data.
 * Extracted from analytics/page.tsx so it can be reused
 * on the dashboard overview and analytics page.
 *
 * Built with raw SVG — no charting library needed for this
 * complexity level. Shows you understand the fundamentals.
 *
 * Props:
 *   data    — array of { date, messages, tokens }
 *   height  — chart height in px (default 120)
 */

'use client'

import styles from './UsageChart.module.css'

interface DataPoint {
  date:     string
  messages: number
  tokens:   number
}

interface Props {
  data:   DataPoint[]
  height?: number
}

export default function UsageChart({ data, height = 120 }: Props) {
  if (!data || data.length === 0) {
    return (
      <div className={styles.empty}>
        No usage data for this period
      </div>
    )
  }

  // Find the max value to scale bars proportionally
  const maxVal = Math.max(...data.map(d => d.messages), 1)

  // Calculate bar width based on how many data points we have
  // Minimum 4px wide, maximum 16px
  const totalW = 600
  const barW   = Math.max(4, Math.min(16, Math.floor(totalW / data.length) - 3))

  return (
    <div className={styles.wrapper}>
      <svg
        width="100%"
        height={height + 36}
        viewBox={`0 0 ${Math.max(totalW, data.length * (barW + 3))} ${height + 36}`}
        preserveAspectRatio="none"
        className={styles.svg}
      >
        {data.map((d, i) => {
          // Bar height proportional to max value — min 2px so empty days are visible
          const barH = Math.max(2, (d.messages / maxVal) * height)
          const x    = i * (barW + 3)
          const y    = height - barH

          return (
            <g key={d.date}>
              {/* ── Bar ── */}
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={2}
                // Blue for days with activity, subtle for empty days
                fill={d.messages > 0 ? 'var(--accent)' : 'var(--bg-overlay)'}
                opacity={d.messages > 0 ? 0.85 : 1}
              >
                {/* Native tooltip on hover */}
                <title>
                  {new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  {': '}
                  {d.messages} messages · {d.tokens.toLocaleString()} tokens
                </title>
              </rect>

              {/* ── Date label ── every 7th bar to avoid crowding ── */}
              {i % 7 === 0 && (
                <text
                  x={x + barW / 2}
                  y={height + 22}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-mono)"
                >
                  {new Date(d.date).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric',
                  })}
                </text>
              )}
            </g>
          )
        })}

        {/* ── Baseline ── */}
        <line
          x1={0}
          y1={height}
          x2={Math.max(totalW, data.length * (barW + 3))}
          y2={height}
          stroke="var(--border)"
          strokeWidth={1}
        />
      </svg>

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={styles.legendDot} style={{ background: 'var(--accent)' }} />
          <span>Messages per day</span>
        </div>
        <span className={styles.legendNote}>Hover bars for details</span>
      </div>
    </div>
  )
}