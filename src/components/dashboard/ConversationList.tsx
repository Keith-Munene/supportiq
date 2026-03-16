/**
 * src/components/dashboard/ConversationList.tsx
 *
 * Reusable conversation list used in the conversations page.
 * Renders a scrollable list of conversation previews.
 * Each row shows session ID, message count, status badge, and timestamp.
 */

import { MessageSquare, Clock, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/Button'
import type { Conversation } from '@/types'
import styles from './ConversationList.module.css'

interface Props {
  conversations: Conversation[]
  selectedId?: string | null
  onSelect: (id: string) => void
}

// Format a timestamp into a human-readable relative string
function timeAgo(dateStr: string): string {
  const d    = new Date(dateStr)
  const diffH = (Date.now() - d.getTime()) / 3_600_000
  if (diffH < 1)  return 'Just now'
  if (diffH < 24) return `${Math.floor(diffH)}h ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function ConversationList({ conversations, selectedId, onSelect }: Props) {
  if (conversations.length === 0) {
    return (
      <div className={styles.empty}>
        <MessageSquare size={32} opacity={0.2} />
        <p>No conversations yet</p>
        <span>Messages will appear here once customers use your widget</span>
      </div>
    )
  }

  return (
    <div className={styles.list}>
      {conversations.map(conv => (
        <button
          key={conv.id}
          className={`${styles.item} ${selectedId === conv.id ? styles.itemActive : ''}`}
          onClick={() => onSelect(conv.id)}
        >
          {/* Icon */}
          <div className={styles.icon}>
            <MessageSquare size={14} />
          </div>

          {/* Content */}
          <div className={styles.content}>
            <div className={styles.session}>
              {conv.sessionId.slice(0, 14)}…
            </div>
            <div className={styles.meta}>
              <Clock size={10} />
              <span>{timeAgo(conv.updatedAt)}</span>
              <span>·</span>
              <span>{conv._count?.messages ?? 0} msgs</span>
            </div>
          </div>

          {/* Status */}
          <div className={styles.right}>
            <Badge variant={conv.status === 'resolved' ? 'success' : 'blue'}>
              {conv.status}
            </Badge>
            {conv.satisfaction != null && (
              <span className={styles.stars}>★ {conv.satisfaction}</span>
            )}
          </div>

          <ChevronRight size={13} color="var(--text-muted)" />
        </button>
      ))}
    </div>
  )
}