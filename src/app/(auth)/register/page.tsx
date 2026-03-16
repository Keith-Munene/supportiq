/**
 * src/app/(auth)/register/page.tsx — Registration Page
 *
 * Creates both the user account AND their organisation.
 * On success, immediately signs them in via signIn()
 * so they don't have to log in manually after registering.
 */

'use client'

import { useState, FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User, Mail, Lock, Building2, Zap, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import styles from '../auth.module.css'

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', orgName: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const router = useRouter()

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Step 1 — Create the account
      const res  = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Registration failed')
        setLoading(false)
        return
      }

      // Step 2 — Auto-login so they land straight in the dashboard
      await signIn('credentials', {
        email: form.email.toLowerCase(),
        password: form.password,
        redirect: false,
      })

      router.push('/dashboard')
      router.refresh()

    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const fields = [
    { key: 'name',    label: 'Full Name',         type: 'text',  placeholder: 'Keith Munene',          icon: <User size={15} /> },
    { key: 'orgName', label: 'Company Name',       type: 'text',  placeholder: 'Acme Corp',             icon: <Building2 size={15} /> },
    { key: 'email',   label: 'Work Email',         type: 'email', placeholder: 'you@company.com',       icon: <Mail size={15} /> },
    { key: 'password',label: 'Password',           type: 'password', placeholder: 'Min 8 characters',  icon: <Lock size={15} /> },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}><Zap size={20} /></div>
          <span className={styles.logoText}>SupportIQ</span>
        </div>

        <div className={styles.header}>
          <h1 className={styles.title}>Get started free</h1>
          <p className={styles.subtitle}>No credit card required</p>
        </div>

        {error && (
          <div className={styles.error}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {fields.map(f => (
            <div key={f.key} className={styles.field}>
              <label className={styles.label}>{f.label}</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputIcon}>{f.icon}</span>
                <input
                  type={f.type}
                  value={form[f.key as keyof typeof form]}
                  onChange={set(f.key)}
                  placeholder={f.placeholder}
                  className={styles.input}
                  required
                  autoFocus={f.key === 'name'}
                />
              </div>
            </div>
          ))}

          <Button
            type="submit"
            loading={loading}
            disabled={!form.name || !form.email || !form.password || !form.orgName}
          >
            Create Free Account
          </Button>

          <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
            By signing up you agree to our Terms of Service.
          </p>
        </form>

        <p className={styles.switch}>
          Already have an account?{' '}
          <Link href="/login" className={styles.switchLink}>Sign in →</Link>
        </p>
      </div>
    </div>
  )
}