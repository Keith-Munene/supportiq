/**
 * src/components/dashboard/KnowledgeUpload.tsx
 *
 * Standalone form component for adding a knowledge base document.
 * Extracted from the knowledge page so it can be reused
 * anywhere — e.g. in an onboarding wizard or a modal.
 *
 * Props:
 *   onSuccess(doc) — called after a doc is successfully created
 *   onCancel()     — called when user dismisses the form
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import type { KnowledgeDoc } from '@/types'
import styles from './KnowledgeUpload.module.css'

const CATEGORIES = ['general', 'billing', 'features', 'troubleshooting', 'policies']

interface Props {
  onSuccess: (doc: KnowledgeDoc) => void
  onCancel:  () => void
}

export default function KnowledgeUpload({ onSuccess, onCancel }: Props) {
  const [form, setForm] = useState({
    title: '', content: '', category: 'general',
  })
  const [saving, setSaving] = useState(false)

  const set = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required')
      return
    }

    setSaving(true)
    try {
      const res  = await fetch('/api/knowledge', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to save document')
        return
      }

      toast.success('Document added to knowledge base')
      onSuccess(data.data)

    } catch {
      toast.error('Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {/* Title */}
      <div className={styles.field}>
        <label className={styles.label}>Title *</label>
        <input
          value={form.title}
          onChange={set('title')}
          placeholder="e.g. Refund Policy"
          className={styles.input}
          required
          autoFocus
        />
      </div>

      {/* Category */}
      <div className={styles.field}>
        <label className={styles.label}>Category</label>
        <select
          value={form.category}
          onChange={set('category')}
          className={styles.input}
        >
          {CATEGORIES.map(c => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      <div className={styles.field}>
        <label className={styles.label}>Content *</label>
        <textarea
          value={form.content}
          onChange={set('content')}
          placeholder="Paste your FAQ, help article, or product documentation here…"
          className={styles.textarea}
          rows={8}
          required
        />
        <span className={styles.charCount}>
          {form.content.length.toLocaleString()} characters
        </span>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <Button type="submit" loading={saving}>
          Save Document
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}