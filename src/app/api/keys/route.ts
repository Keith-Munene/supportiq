/**
 * src/app/api/keys/route.ts — API Key Management
 *
 * GET    /api/keys       → List API keys (masked)
 * POST   /api/keys       → Generate a new API key
 * DELETE /api/keys?id=   → Revoke an API key
 *
 * API keys authenticate the embeddable widget.
 * We show the full key ONCE at creation — after that it's masked.
 * This mirrors how GitHub, Stripe, and other SaaS tools work.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { maskApiKey } from '@/lib/utils'
import crypto from 'crypto'

// ── GET /api/keys ──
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

    const keys = await db.apiKey.findMany({
      where: { orgId: org.id },
      orderBy: { createdAt: 'desc' },
    })

    // Mask the keys before returning — never expose full keys after creation
    const maskedKeys = keys.map(key => ({
      ...key,
      key: maskApiKey(key.key),
    }))

    return NextResponse.json({ data: maskedKeys })

  } catch (error) {
    console.error('Keys GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch keys' }, { status: 500 })
  }
}

// ── POST /api/keys ──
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

    // ── Check API key quota ──
    const existingCount = await db.apiKey.count({ where: { orgId: org.id } })
    if (existingCount >= org.plan.apiKeys) {
      return NextResponse.json(
        { error: `Your plan allows up to ${org.plan.apiKeys} API keys.` },
        { status: 429 }
      )
    }

    const { name } = await request.json()

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Key name is required' }, { status: 400 })
    }

    // ── Generate a cryptographically secure API key ──
    // sq_ prefix makes it easy to identify in logs
    // 32 random bytes = 64 hex characters = very hard to brute force
    const rawKey = `sq_live_${crypto.randomBytes(32).toString('hex')}`

    const apiKey = await db.apiKey.create({
      data: {
        orgId: org.id,
        name: name.trim(),
        key: rawKey, // In production: hash this and store the hash
      },
    })

    // Return the FULL key — this is the ONLY time we show it
    return NextResponse.json(
      { data: { ...apiKey, key: rawKey } },
      { status: 201 }
    )

  } catch (error) {
    console.error('Keys POST error:', error)
    return NextResponse.json({ error: 'Failed to create key' }, { status: 500 })
  }
}

// ── DELETE /api/keys?id=xxx ──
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
    const keyId = searchParams.get('id')

    if (!keyId) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    await db.apiKey.deleteMany({
      where: { id: keyId, orgId: org.id },
    })

    return NextResponse.json({ data: { success: true } })

  } catch (error) {
    console.error('Keys DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete key' }, { status: 500 })
  }
}