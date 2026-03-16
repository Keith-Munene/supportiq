/**
 * src/components/dashboard/ApiKeyManager.tsx
 *
 * Reusable API key list + create form component.
 * Extracted from settings/page.tsx so it can be embedded
 * in other contexts (e.g. onboarding flow, modal).
 *
 * Behaviour:
 * - Lists existing keys (masked after creation)
 * - Create new key → shows full key ONCE with copy button
 * - Revoke key with confirmation
 */

'use client'

import { useState } from 'react'
import { Plus, Trash2, Copy, Key, Eye } from 'lucide-react'
import { Button, Badge, Spinner } from '@/components/ui/Button'
import { maskApiKey } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { ApiKey } from '@/types'
import styles from './ApiKeyManager.module.css'

interface Props {
  initialKeys: ApiKey[]
  maxKeys:     number   // From the org's plan
}

export default function ApiKeyManager({ initialKeys, maxKeys }: Props) {
  const [keys, setKeys]             = useState<ApiKey[]>(initialKeys)
  const [creating, setCreating]     = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [showForm, setShowForm]     = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  // Newly created key — shown once, then gone forever
  const [revealedKey, setRevealedKey] = useState<string | null>(null)

  const atLimit = keys.length >= maxKeys

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newKeyName.trim()) return

    setCreating(true)
    try {
      const res  = await fetch('/api/keys', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name: newKeyName }),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to create key')
        return
      }

      // Store full key for one-time display
      setRevealedKey(data.data.key)
      // Add masked version to the list
      setKeys(prev => [{ ...data.data, key: maskApiKey(data.data.key) }, ...prev])
      setNewKeyName('')
      setShowForm(false)
      toast.success("Key created — copy it now, it won't appear again")

    } catch {
      toast.error('Something went wrong')
    } finally {
      setCreating(false)
    }
  }

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this key? Any widget using it stops working immediately.')) return

    setDeletingId(id)
    try {
      await fetch(`/api/keys?id=${id}`, { method: 'DELETE' })
      setKeys(prev => prev.filter(k => k.id !== id))
      toast.success('Key revoked')
    } catch {
      toast.error('Failed to revoke key')
    } finally {
      setDeletingId(null)
    }
  }

  const copy = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className={styles.manager}>
      {/* Create key button / quota warning */}
      <div className={styles.toolbar}>
        {atLimit ? (
          <p className={styles.limitMsg}>
            You've reached your plan's limit of {maxKeys} API keys.
            Upgrade to create more.
          </p>
        ) : (
          <Button size="sm" onClick={() => setShowForm(v => !v)}>
            <Plus size={14} />
            New API Key
          </Button>
        )}
      </div>

      {/* New key form */}
      {showForm && (
        <form onSubmit={handleCreate} className={styles.createForm}>
          <input
            value={newKeyName}
            onChange={e => setNewKeyName(e.target.value)}
            placeholder="Key name e.g. Production Widget"
            className={styles.nameInput}
            autoFocus
            required
          />
          <Button type="submit" size="sm" loading={creating}>Create</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setShowForm(false)}>
            Cancel
          </Button>
        </form>
      )}

      {/* One-time key reveal */}
      {revealedKey && (
        <div className={styles.reveal}>
          <div className={styles.revealHeader}>
            <Eye size={14} color="var(--success)" />
            <strong>Copy your key now — it won&apos;t be shown again</strong>
          </div>
          <div className={styles.revealKey}>
            <code>{revealedKey}</code>
            <button className={styles.copyBtn} onClick={() => copy(revealedKey)}>
              <Copy size={13} /> Copy
            </button>
          </div>
          <button className={styles.dismissBtn} onClick={() => setRevealedKey(null)}>
            I&apos;ve saved it, dismiss
          </button>
        </div>
      )}

      {/* Keys list */}
      {keys.length === 0 ? (
        <div className={styles.empty}>
          <Key size={28} opacity={0.2} />
          <p>No API keys yet</p>
          <span>Create a key to embed the widget on your site</span>
        </div>
      ) : (
        <div className={styles.list}>
          {keys.map(k => (
            <div key={k.id} className={styles.keyRow}>
              <Key size={13} color="var(--text-muted)" />
              <div className={styles.keyInfo}>
                <span className={styles.keyName}>{k.name}</span>
                <code className={styles.keyMask}>{k.key}</code>
              </div>
              <div className={styles.keyMeta}>
                {k.lastUsed ? (
                  <Badge variant="success">
                    Used {new Date(k.lastUsed).toLocaleDateString()}
                  </Badge>
                ) : (
                  <Badge>Never used</Badge>
                )}
              </div>
              <button
                className={styles.revokeBtn}
                onClick={() => handleRevoke(k.id)}
                disabled={deletingId === k.id}
                title="Revoke key"
              >
                {deletingId === k.id ? <Spinner size={13} /> : <Trash2 size={13} />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}