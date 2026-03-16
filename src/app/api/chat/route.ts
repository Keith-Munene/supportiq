/**
 * src/app/api/chat/route.ts — Public AI Chat Endpoint
 *
 * POST /api/chat
 *
 * This is the endpoint the embeddable widget calls when a customer
 * sends a message. It is PUBLIC — no user session required.
 * Instead, it authenticates using the organisation's API key.
 *
 * FLOW:
 * 1. Widget sends: { apiKey, sessionId, message, conversationId? }
 * 2. We verify the API key → find the org
 * 3. Check quota → reject if over monthly limit
 * 4. Find or create conversation for this session
 * 5. Fetch org's knowledge base documents
 * 6. Build system prompt with knowledge context
 * 7. Call Claude AI with conversation history + new message
 * 8. Save both messages (user + AI) to database
 * 9. Increment usage tracking
 * 10. Return AI response
 *
 * RATE LIMITING: In production, add rate limiting per IP/apiKey
 * to prevent abuse. Redis would be ideal for this.
 */

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { anthropic, buildSystemPrompt } from '@/lib/anthropic'
import { checkQuota, incrementUsage } from '@/lib/quota'

export async function POST(request: NextRequest) {
  try {
    const { apiKey, sessionId, message, conversationId } = await request.json()

    // ── Validate required fields ──
    if (!apiKey || !sessionId || !message) {
      return NextResponse.json(
        { error: 'apiKey, sessionId, and message are required' },
        { status: 400 }
      )
    }

    if (message.trim().length === 0) {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 })
    }

    if (message.length > 1000) {
      return NextResponse.json({ error: 'Message too long (max 1000 chars)' }, { status: 400 })
    }

    // ── Verify API Key ──
    // Find the API key record — this tells us which org is making the request
    const apiKeyRecord = await db.apiKey.findUnique({
      where: { key: apiKey },
      include: {
        org: {
          include: {
            plan: true,
            knowledgeDocs: true, // Fetch all knowledge docs for context
          },
        },
      },
    })

    if (!apiKeyRecord) {
      return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
    }

    const org = apiKeyRecord.org

    // Update lastUsed timestamp on the API key
    await db.apiKey.update({
      where: { id: apiKeyRecord.id },
      data: { lastUsed: new Date() },
    })

    // ── Check quota ──
    const quota = await checkQuota(org.id)
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: 'Monthly message limit reached',
          message: "I'm sorry, but this support assistant has reached its monthly limit. Please contact support directly.",
          quotaExceeded: true,
        },
        { status: 429 }
      )
    }

    // ── Find or create conversation ──
    let conversation
    if (conversationId) {
      // Existing conversation — fetch it with message history
      conversation = await db.conversation.findUnique({
        where: { id: conversationId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            take: 20, // Last 20 messages for context (avoid token overflow)
          },
        },
      })
    }

    if (!conversation) {
      // New conversation — create it
      conversation = await db.conversation.create({
        data: {
          orgId: org.id,
          sessionId,
          status: 'open',
        },
        include: { messages: true },
      })
    }

    // ── Build message history for Claude ──
    // Claude needs the conversation history to understand context
    // We map our DB messages to the format Anthropic expects
    const messageHistory = (conversation.messages ?? []).map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }))

    // Add the new user message to history
    messageHistory.push({ role: 'user', content: message })

    // ── Get widget settings ──
    const widgetSettings = org.widgetSettings as {
      botName?: string
      primaryColor?: string
      greeting?: string
    }

    // ── Call Claude AI ──
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001', // Fast and cost-effective for support
      max_tokens: 500,                     // Keep responses concise
      // System prompt contains the knowledge base and behaviour rules
      system: buildSystemPrompt(
        org.name,
        widgetSettings.botName ?? 'Support Assistant',
        org.knowledgeDocs
      ),
      messages: messageHistory,
    })

    // Extract the text response from Claude
    const aiResponse = response.content[0].type === 'text'
      ? response.content[0].text
      : 'I apologize, I could not generate a response.'

    // Count tokens used for quota tracking
    const tokensUsed = response.usage.input_tokens + response.usage.output_tokens

    // ── Save messages to database ──
    await db.message.createMany({
      data: [
        // The customer's message
        {
          conversationId: conversation.id,
          role: 'user',
          content: message,
          tokensUsed: 0, // Only the AI response costs tokens
        },
        // The AI's response
        {
          conversationId: conversation.id,
          role: 'assistant',
          content: aiResponse,
          tokensUsed,
        },
      ],
    })

    // ── Update conversation timestamp ──
    await db.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    })

    // ── Record usage for quota tracking and analytics ──
    await incrementUsage(org.id, tokensUsed)

    return NextResponse.json({
      data: {
        message: aiResponse,
        conversationId: conversation.id,
        tokensUsed,
        quotaRemaining: quota.limit - quota.used - 1,
      },
    })

  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: 'Failed to process message. Please try again.' },
      { status: 500 }
    )
  }
}