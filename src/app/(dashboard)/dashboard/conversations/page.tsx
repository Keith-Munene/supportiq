/**
 * src/app/(dashboard)/conversations/page.tsx — Conversation History
 *
 * Split-pane layout:
 * Left  — scrollable list of all conversations
 * Right — selected conversation with full message thread
 *
 * Uses URL search params (?id=xxx) so conversations are linkable/shareable.
 */

'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { MessageSquare, Clock, CheckCircle, ChevronRight } from 'lucide-react'
import { Spinner } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Button'
import type { Conversation, Message } from '@/types'
import styles from './page.module.css'

export default function ConversationsPage() {
  const searchParams = useSearchParams()
  const router       = useRouter()
  const selectedId   = searchParams.get('id')

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selected, setSelected]           = useState<Conversation | null>(null)
  const [loading, setLoading]             = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)

  // Load conversation list
  useEffect(() => {
    const fetch_data = async () => {
      try {
        const res  = await fetch('/api/conversations')
        const data = await res.json()
        if (res.ok) setConversations(data.data)
      } finally {
        setLoading(false)
      }
    }
    fetch_data()
  }, [])

  // Load conversation detail when ID changes
  useEffect(() => {
    if (!selectedId) { setSelected(null); return }

    const loadDetail = async () => {
      setDetailLoading(true)
      try {
        const res  = await fetch(`/api/conversations?id=${selectedId}`)
        const data = await res.json()
        if (res.ok) setSelected(data.data)
      } finally {
        setDetailLoading(false)
      }
    }
    loadDetail()
  }, [selectedId])

  const selectConversation = (id: string) => {
    router.push(`/dashboard/conversations?id=${id}`, { scroll: false })
  }

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr)
    const now = new Date()
    const diffH = (now.getTime() - d.getTime()) / 3600000

    if (diffH < 1) return 'Just now'
    if (diffH < 24) return `${Math.floor(diffH)}h ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Conversations</h1>
        <p className={styles.subtitle}>
          {conversations.length} total conversations
        </p>
      </div>

      <div className={styles.split}>
        {/* ── Left: conversation list ── */}
        <div className={styles.list}>
          {loading ? (
            <div className={styles.loadingState}><Spinner /></div>
          ) : conversations.length === 0 ? (
            <div className={styles.empty}>
              <MessageSquare size={32} opacity={0.2} />
              <p>No conversations yet</p>
            </div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                className={`${styles.convItem} ${selectedId === conv.id ? styles.convItemActive : ''}`}
                onClick={() => selectConversation(conv.id)}
              >
                <div className={styles.convIcon}>
                  <MessageSquare size={14} />
                </div>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <div className={styles.convSession}>
                    Session {conv.sessionId.slice(0, 10)}…
                  </div>
                  <div className={styles.convMeta}>
                    <span>{conv._count?.messages ?? 0} messages</span>
                    <span>·</span>
                    <Clock size={11} />
                    <span>{formatTime(conv.updatedAt)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <Badge variant={conv.status === 'resolved' ? 'success' : 'blue'}>
                    {conv.status}
                  </Badge>
                  {conv.satisfaction && (
                    <span style={{ fontSize: '11px', color: 'var(--warning)' }}>
                      ★ {conv.satisfaction}/5
                    </span>
                  )}
                </div>
                <ChevronRight size={14} color="var(--text-muted)" />
              </button>
            ))
          )}
        </div>

        {/* ── Right: conversation detail ── */}
        <div className={styles.detail}>
          {!selectedId ? (
            <div className={styles.detailEmpty}>
              <MessageSquare size={40} opacity={0.15} />
              <p>Select a conversation to view messages</p>
            </div>
          ) : detailLoading ? (
            <div className={styles.loadingState}><Spinner /></div>
          ) : selected ? (
            <div className={styles.messages}>
              {/* Detail header */}
              <div className={styles.detailHeader}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>
                    Session {selected.sessionId.slice(0, 16)}…
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Started {new Date(selected.createdAt).toLocaleString()}
                  </div>
                </div>
                <Badge variant={selected.status === 'resolved' ? 'success' : 'blue'}>
                  {selected.status}
                </Badge>
              </div>

              {/* Message thread */}
              <div className={styles.messageThread}>
                {selected.messages?.map((msg: Message) => (
                  <div
                    key={msg.id}
                    className={`${styles.msg} ${msg.role === 'assistant' ? styles.msgAssistant : styles.msgUser}`}
                  >
                    <div className={styles.msgRole}>
                      {msg.role === 'assistant' ? '🤖 AI Assistant' : '👤 Customer'}
                    </div>
                    <div className={styles.msgContent}>{msg.content}</div>
                    <div className={styles.msgTime}>
                      {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit', minute: '2-digit',
                      })}
                      {msg.tokensUsed > 0 && (
                        <span> · {msg.tokensUsed} tokens</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}