/**
 * src/app/api/knowledge/route.ts — Knowledge Base API
 *
 * GET    /api/knowledge     → List all knowledge docs for the org
 * POST   /api/knowledge     → Create a new knowledge doc
 * DELETE /api/knowledge?id= → Delete a knowledge doc
 *
 * The knowledge base is what gives the AI context about the business.
 * More relevant docs = better, more accurate answers for customers.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// ── GET /api/knowledge ──
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    const docs = await db.knowledgeDoc.findMany({
      where: { orgId: org.id },
      orderBy: { createdAt: 'desc' },
      // Don't return full content in the list — save bandwidth
      select: {
        id: true,
        title: true,
        category: true,
        createdAt: true,
        updatedAt: true,
        // Truncate content to first 200 chars for preview
        content: true,
      },
    })

    return NextResponse.json({ data: docs })

  } catch (error) {
    console.error('Knowledge GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch docs' }, { status: 500 })
  }
}

// ── POST /api/knowledge ──
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
      include: { plan: true },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    // ── Check knowledge doc quota ──
    const existingCount = await db.knowledgeDoc.count({
      where: { orgId: org.id },
    })

    if (existingCount >= org.plan.knowledgeDocs) {
      return NextResponse.json(
        {
          error: `Your plan allows up to ${org.plan.knowledgeDocs} knowledge documents. Upgrade to add more.`,
        },
        { status: 429 }
      )
    }

    const { title, content, category } = await request.json()

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    const doc = await db.knowledgeDoc.create({
      data: {
        orgId: org.id,
        title: title.trim(),
        content: content.trim(),
        category: category || 'general',
      },
    })

    return NextResponse.json({ data: doc }, { status: 201 })

  } catch (error) {
    console.error('Knowledge POST error:', error)
    return NextResponse.json({ error: 'Failed to create doc' }, { status: 500 })
  }
}

// ── DELETE /api/knowledge?id=xxx ──
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const docId = searchParams.get('id')

    if (!docId) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    // deleteMany with orgId check ensures users can only delete their own docs
    await db.knowledgeDoc.deleteMany({
      where: { id: docId, orgId: org.id },
    })

    return NextResponse.json({ data: { success: true } })

  } catch (error) {
    console.error('Knowledge DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete doc' }, { status: 500 })
  }
}