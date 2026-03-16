/**
 * src/app/api/conversations/route.ts — Conversations API
 *
 * GET /api/conversations          → List all conversations for the org
 * GET /api/conversations?id=xxx   → Get a single conversation with messages
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the user's organisation
    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('id')

    // ── Single conversation with full message history ──
    if (conversationId) {
      const conversation = await db.conversation.findFirst({
        where: { id: conversationId, orgId: org.id }, // Scoped to this org only
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
      }

      return NextResponse.json({ data: conversation })
    }

    // ── List all conversations ──
    // Pagination via cursor — better than skip/take for real-time data
    const cursor = searchParams.get('cursor')
    const limit = 20

    const conversations = await db.conversation.findMany({
      where: { orgId: org.id },
      include: {
        _count: { select: { messages: true } },
        // Get the last message for preview
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
    })

    return NextResponse.json({ data: conversations })

  } catch (error) {
    console.error('Conversations error:', error)
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 })
  }
}