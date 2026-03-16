/**
 * src/app/(dashboard)/knowledge/page.tsx — Knowledge Base Manager
 *
 * 'use client' — manages form state, API calls, local list state.
 *
 * Users upload documents (FAQs, help articles, product docs) here.
 * These documents are injected into Claude's context when answering
 * customer questions — this is what makes the AI answer accurately
 * for THIS specific business.
 */

'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, BookOpen, FileText, X } from 'lucide-react'
import { Button, Spinner, Badge } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import type { KnowledgeDoc } from '@/types'
import styles from './page.module.css'

const CATEGORIES = ['general', 'billing', 'features', 'troubleshooting', 'policies']

export default function KnowledgePage() {
  const [docs, setDocs]             = useState<KnowledgeDoc[]>([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [saving, setSaving]         = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Form state for creating a new document
  const [form, setForm] = useState({
    title: '', content: '', category: 'general',
  })

  // Load existing docs on mount
  useEffect(() => {
    fetchDocs()
  }, [])

  const fetchDocs = async () => {
    try {
      const res  = await fetch('/api/knowledge')
      const data = await res.json()
      if (res.ok) setDocs(data.data)
    } catch {
      toast.error('Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return

    setSaving(true)
    try {
      const res  = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error)
        return
      }

      // Prepend new doc to list — no need to re-fetch
      setDocs(prev => [data.data, ...prev])
      setForm({ title: '', content: '', category: 'general' })
      setShowForm(false)
      toast.success('Document added to knowledge base')

    } catch {
      toast.error('Failed to save document')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document? The AI will no longer use it.')) return

    setDeletingId(id)
    try {
      await fetch(`/api/knowledge?id=${id}`, { method: 'DELETE' })
      // Optimistic update — remove from UI immediately
      setDocs(prev => prev.filter(d => d.id !== id))
      toast.success('Document removed')
    } catch {
      toast.error('Failed to delete document')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Knowledge Base</h1>
          <p className={styles.subtitle}>
            Add documents to teach your AI assistant about your business.
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus size={15} />
          Add Document
        </Button>
      </div>

      {/* Tip card */}
      <div className={styles.tip}>
        <BookOpen size={16} color="var(--accent)" />
        <div>
          <strong>Tip:</strong> Add your FAQ pages, product documentation, pricing info,
          and return policies. The more relevant content you add, the better your AI
          assistant performs.
        </div>
      </div>

      {/* Create form — shown as an inline panel */}
      {showForm && (
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h3>New Document</h3>
            <button
              onClick={() => setShowForm(false)}
              className={styles.closeBtn}
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleCreate} className={styles.form}>
            {/* Title */}
            <div className={styles.field}>
              <label className={styles.label}>Title</label>
              <input
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Refund Policy"
                required
                style={{ padding: '10px 12px' }}
              />
            </div>

            {/* Category */}
            <div className={styles.field}>
              <label className={styles.label}>Category</label>
              <select
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                style={{ padding: '10px 12px' }}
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
              <label className={styles.label}>Content</label>
              <textarea
                value={form.content}
                onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                placeholder="Paste your FAQ text, help article content, or product documentation here..."
                rows={8}
                required
                style={{ padding: '10px 12px', resize: 'vertical', fontFamily: 'var(--font-sans)' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <Button type="submit" loading={saving}>
                Save Document
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Documents list */}
      {loading ? (
        <div className={styles.loadingState}>
          <Spinner size={24} />
        </div>
      ) : docs.length === 0 ? (
        <div className={styles.empty}>
          <FileText size={40} opacity={0.2} />
          <h3>No documents yet</h3>
          <p>Add your first document to start training your AI assistant.</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus size={15} />
            Add First Document
          </Button>
        </div>
      ) : (
        <div className={styles.docList}>
          {docs.map(doc => (
            <div key={doc.id} className={styles.docCard}>
              <div className={styles.docIcon}>
                <FileText size={16} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className={styles.docTitle}>{doc.title}</div>
                <div className={styles.docMeta}>
                  <Badge>{doc.category}</Badge>
                  <span>{doc.content.length.toLocaleString()} characters</span>
                  <span>·</span>
                  <span>
                    {new Date(doc.createdAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}
                  </span>
                </div>
                <p className={styles.docPreview}>
                  {doc.content.slice(0, 120)}
                  {doc.content.length > 120 && '…'}
                </p>
              </div>
              <button
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId === doc.id}
                className={styles.deleteBtn}
                title="Delete document"
              >
                {deletingId === doc.id
                  ? <Spinner size={14} />
                  : <Trash2 size={14} />
                }
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}