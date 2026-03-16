/**
 * src/components/dashboard/StatsCard.tsx — Metric Display Card
 *
 * Displays a single KPI (Key Performance Indicator) with:
 * - Icon
 * - Label
 * - Value
 * - Optional trend (up/down percentage)
 *
 * Used across the dashboard and admin panel.
 */

import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  // trend: positive = green arrow up, negative = red arrow down
  trend?: number
  trendLabel?: string
  color?: string
}

export default function StatsCard({
  label,
  value,
  icon,
  trend,
  trendLabel,
  color = 'var(--accent)',
}: StatsCardProps) {
  const isPositive = trend !== undefined && trend >= 0

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      transition: 'var(--transition)',
    }}>
      {/* Header: label + icon */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {label}
        </span>
        <div style={{
          width: '32px', height: '32px',
          background: `${color}15`,
          border: `1px solid ${color}30`,
          borderRadius: 'var(--radius-md)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
        }}>
          {icon}
        </div>
      </div>

      {/* Value */}
      <div style={{
        fontSize: '26px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        letterSpacing: '-0.02em',
        lineHeight: 1,
      }}>
        {value}
      </div>

      {/* Trend indicator */}
      {trend !== undefined && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '12px',
          color: isPositive ? 'var(--success)' : 'var(--danger)',
        }}>
          {isPositive
            ? <TrendingUp size={13} />
            : <TrendingDown size={13} />
          }
          <span>{isPositive ? '+' : ''}{trend}%</span>
          {trendLabel && (
            <span style={{ color: 'var(--text-muted)' }}>{trendLabel}</span>
          )}
        </div>
      )}
    </div>
  )
}