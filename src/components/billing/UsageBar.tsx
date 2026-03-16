/**
 * src/components/billing/UsageBar.tsx — Quota Usage Indicator
 *
 * Visual progress bar showing how much of the monthly quota has been used.
 * Color changes: green → yellow → red as usage increases.
 * Shown on the dashboard and billing page.
 */

interface UsageBarProps {
  label: string
  used: number
  limit: number
  unit?: string
}

export default function UsageBar({ label, used, limit, unit = '' }: UsageBarProps) {
  // Calculate percentage — cap at 100 for display
  const percent = Math.min((used / limit) * 100, 100)

  // Color changes based on usage level
  // Green = healthy, Yellow = approaching limit, Red = at/over limit
  const barColor =
    percent >= 90 ? 'var(--danger)' :
    percent >= 70 ? 'var(--warning)' :
    'var(--success)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Label row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {label}
        </span>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {used.toLocaleString()}{unit} / {limit.toLocaleString()}{unit}
        </span>
      </div>

      {/* Progress bar track */}
      <div style={{
        height: '6px',
        background: 'var(--bg-overlay)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}>
        {/* Filled portion */}
        <div style={{
          height: '100%',
          width: `${percent}%`,
          background: barColor,
          borderRadius: '3px',
          transition: 'width 0.5s ease, background 0.3s ease',
        }} />
      </div>

      {/* Warning message when approaching limit */}
      {percent >= 80 && (
        <p style={{ fontSize: '11px', color: barColor }}>
          {percent >= 100
            ? '⚠️ Limit reached — upgrade to continue'
            : `${Math.round(100 - percent)}% remaining`
          }
        </p>
      )}
    </div>
  )
}