/**
 * src/components/ui/Button.tsx — Reusable Button Component
 *
 * A single Button component that handles all variants.
 * Using a single component ensures consistent styling and behaviour
 * across the entire app — change it here, it changes everywhere.
 */

import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary:   'bg-blue-600 text-white hover:bg-blue-500 active:bg-blue-700',
    secondary: 'bg-zinc-800 text-zinc-100 border border-zinc-700 hover:bg-zinc-700',
    ghost:     'bg-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800',
    danger:    'bg-red-600/10 text-red-400 border border-red-600/20 hover:bg-red-600/20',
  }

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-sm px-5 py-2.5',
  }

  return (
    <button
      disabled={disabled || loading}
      className={cn(base, variants[variant], sizes[size], className)}
      style={{ fontFamily: 'var(--font-sans)' }}
      {...props}
    >
      {loading && <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />}
      {children}
    </button>
  )
}

/**
 * Badge — Small status/label indicator
 */
interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'blue'
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-zinc-800 text-zinc-400 border-zinc-700',
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    danger:  'bg-red-500/10 text-red-400 border-red-500/20',
    blue:    'bg-blue-500/10 text-blue-400 border-blue-500/20',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
        variants[variant]
      )}
    >
      {children}
    </span>
  )
}

/**
 * Spinner — Loading indicator
 */
export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <div
      style={{
        width: size, height: size,
        border: '2px solid rgba(255,255,255,0.1)',
        borderTopColor: 'var(--accent)',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
        display: 'inline-block',
      }}
    />
  )
}

/**
 * Input — Styled form input
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

export function Input({ label, error, icon, className, ...props }: InputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--text-muted)',
          }}>
            {icon}
          </span>
        )}
        <input
          style={{ padding: icon ? '10px 12px 10px 36px' : '10px 12px' }}
          className={className}
          {...props}
        />
      </div>
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>
      )}
    </div>
  )
}