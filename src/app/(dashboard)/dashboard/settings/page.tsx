/**
 * src/app/(dashboard)/settings/page.tsx — Settings & API Keys
 *
 * Two sections:
 * 1. API Keys — generate keys for the embeddable widget
 * 2. Widget Configuration — customise the chat widget appearance
 *
 * API keys are shown ONCE on creation then masked forever.
 * This mirrors how GitHub tokens and Stripe keys work.
 */

'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Copy, Key, Eye } from 'lucide-react'
import { Button, Badge, Spinner } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { maskApiKey } from '@/lib/utils'
import type { ApiKey } from '@/types'
import styles from './page.module.css'

export default function SettingsPage() {
  const [keys, setKeys]             = useState<ApiKey[]>([])
  const [loading, setLoading]       = useState(true)
  const [creating, setCreating]     = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [newKeyName, setNewKeyName] = useState('')
  const [showForm, setShowForm]     = useState(false)
  // Newly created key — stored temporarily so user can copy it
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null)

  useEffect(() => { fetchKeys() }, [])

  const fetchKeys = async () => {
    try {
      const res  = await fetch('/api/keys')
      const data = await res.json()
      if (res.ok) setKeys(data.data)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newKeyName.trim()) return

    setCreating(true)
    try {
      const res  = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName }),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error)
        return
      }

      // Store the full key value so user can copy it
      // After this the key is masked permanently
      setNewKeyValue(data.data.key)
      setKeys(prev => [{ ...data.data, key: maskApiKey(data.data.key) }, ...prev])
      setNewKeyName('')
      setShowForm(false)
      toast.success('API key created — copy it now, it won\'t be shown again')

    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Revoke this API key? Any widget using it will stop working immediately.')) return

    setDeletingId(id)
    try {
      await fetch(`/api/keys?id=${id}`, { method: 'DELETE' })
      setKeys(prev => prev.filter(k => k.id !== id))
      toast.success('Key revoked')
    } finally {
      setDeletingId(null)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>Manage API keys and widget configuration</p>
        </div>
      </div>

      {/* ── API Keys Section ── */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>API Keys</h2>
            <p className={styles.sectionDesc}>
              Use these keys to authenticate the embeddable widget on your website.
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus size={15} />
            New Key
          </Button>
        </div>

        {/* New key form */}
        {showForm && (
          <form onSubmit={handleCreate} className={styles.newKeyForm}>
            <input
              value={newKeyName}
              onChange={e => setNewKeyName(e.target.value)}
              placeholder="Key name e.g. Production Widget"
              style={{ padding: '9px 12px', flex: 1 }}
              autoFocus
              required
            />
            <Button type="submit" loading={creating} size="sm">Create</Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </form>
        )}

        {/* Newly created key — show once */}
        {newKeyValue && (
          <div className={styles.newKeyAlert}>
            <div className={styles.newKeyAlertHeader}>
              <Eye size={14} />
              <strong>Copy your API key now — it won't be shown again</strong>
            </div>
            <div className={styles.newKeyValue}>
              <code>{newKeyValue}</code>
              <button
                onClick={() => copyToClipboard(newKeyValue)}
                className={styles.copyBtn}
              >
                <Copy size={14} />
                Copy
              </button>
            </div>
            <button
              onClick={() => setNewKeyValue(null)}
              className={styles.dismissBtn}
            >
              I've copied it, dismiss
            </button>
          </div>
        )}

        {/* Keys list */}
        {loading ? (
          <div className={styles.loadingState}><Spinner /></div>
        ) : keys.length === 0 ? (
          <div className={styles.empty}>
            <Key size={32} opacity={0.2} />
            <p>No API keys yet. Create one to embed the widget.</p>
          </div>
        ) : (
          <div className={styles.keyList}>
            {keys.map(key => (
              <div key={key.id} className={styles.keyRow}>
                <Key size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className={styles.keyName}>{key.name}</div>
                  <code className={styles.keyValue}>{key.key}</code>
                </div>
                <div className={styles.keyMeta}>
                  {key.lastUsed ? (
                    <Badge variant="success">
                      Used {new Date(key.lastUsed).toLocaleDateString()}
                    </Badge>
                  ) : (
                    <Badge>Never used</Badge>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(key.id)}
                  disabled={deletingId === key.id}
                  className={styles.revokeBtn}
                  title="Revoke key"
                >
                  {deletingId === key.id ? <Spinner size={13} /> : <Trash2 size={14} />}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Embed Instructions ── */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Widget Embed Code</h2>
        <p className={styles.sectionDesc}>
          Add this script tag to your website's &lt;body&gt; to embed the chat widget.
        </p>
        <div className={styles.codeBlock}>
          <pre><code>{`<script
  src="https://supportiq.app/widget.js"
  data-api-key="YOUR_API_KEY"
  async
></script>`}</code></pre>
          <button
            className={styles.copyBtn}
            onClick={() => copyToClipboard(`<script src="https://supportiq.app/widget.js" data-api-key="YOUR_API_KEY" async></script>`)}
          >
            <Copy size={13} /> Copy
          </button>
        </div>
      </div>
    </div>
  )
}