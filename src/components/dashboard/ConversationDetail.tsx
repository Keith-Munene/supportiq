/**
 * src/components/dashboard/ConversationDetail.tsx
 *
 * Renders the full message thread for a selected conversation.
 * Messages are grouped by role (user/assistant) with timestamps.
 * Shows a placeholder when no conversation is selected.
 */

import { MessageSquare } from 'lucide-react'
import { Badge } from '@/components/ui/Button'
import type { Conversation, Message } from '@/types'
import styles from './ConversationDetail.module.css'

interface Props {
  conversation: Conversation | null
  loading?: boolean
}

export default function ConversationDetail({ conversation, loading }: Props) {
  if (loading) {
    return (
      <div className={styles.placeholder}>
        <div className={styles.spinner} />
      </div>
    )
  }

  if (!conversation) {
    return (
      <div className={styles.placeholder}>
        <MessageSquare size={40} opacity={0.12} />
        <p>Select a conversation to view messages</p>
      </div>
    )
  }

  return (
    <div className={styles.detail}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.headerSession}>
            Session {conversation.sessionId.slice(0, 20)}…
          </div>
          <div className={styles.headerMeta}>
            Started {new Date(conversation.createdAt).toLocaleString('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </div>
        </div>
        <Badge variant={conversation.status === 'resolved' ? 'success' : 'blue'}>
          {conversation.status}
        </Badge>
      </div>

      {/* Messages */}
      <div className={styles.thread}>
        {conversation.messages?.length === 0 && (
          <p className={styles.noMessages}>No messages in this conversation.</p>
        )}

        {conversation.messages?.map((msg: Message) => (
          <div
            key={msg.id}
            className={`${styles.msg} ${msg.role === 'user' ? styles.msgUser : styles.msgAI}`}
          >
            <div className={styles.msgRole}>
              {msg.role === 'user' ? '👤 Customer' : '🤖 AI Assistant'}
            </div>
            <div className={styles.msgBubble}>{msg.content}</div>
            <div className={styles.msgMeta}>
              {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit', minute: '2-digit',
              })}
              {msg.tokensUsed > 0 && ` · ${msg.tokensUsed} tokens`}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}