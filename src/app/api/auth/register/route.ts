/**
 * src/app/api/auth/register/route.ts — User Registration
 *
 * POST /api/auth/register
 *
 * Creates a new user AND their organisation in a single transaction.
 * Every user gets an org — this is the multi-tenant model.
 * Also creates a default "Free" plan membership.
 *
 * Flow:
 * 1. Validate inputs
 * 2. Check email isn't taken
 * 3. Hash password with bcrypt
 * 4. Transaction: create User + Organisation + assign Free plan
 * 5. Return success
 */

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, orgName } = await request.json()

    // ── Validation ──
    if (!name || !email || !password || !orgName) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      )
    }

    // ── Check existing user ──
    const existing = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      )
    }

    // ── Get the Free plan ──
    // This must exist — seed it if missing
    const freePlan = await db.plan.findFirst({
      where: { name: 'Free' },
    })

    if (!freePlan) {
      return NextResponse.json(
        { error: 'System configuration error. Please contact support.' },
        { status: 500 }
      )
    }

    // ── Hash password ──
    const hashedPassword = await bcrypt.hash(password, 12)

    // ── Create unique slug for the org ──
    let slug = generateSlug(orgName)
    // Check if slug already exists and append random suffix if so
    const existingOrg = await db.organisation.findUnique({ where: { slug } })
    if (existingOrg) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`

    // ── Transaction: create User + Org together ──
    // If either fails, both are rolled back — no half-created accounts
    const result = await db.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase(),
          password: hashedPassword,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3b82f6&color=fff`,
        },
      })

      // Create organisation — links to user as owner
      const org = await tx.organisation.create({
        data: {
          name: orgName.trim(),
          slug,
          planId: freePlan.id,
          ownerId: user.id,
          widgetSettings: {
            primaryColor: '#3b82f6',
            botName: 'Support Assistant',
            greeting: `Hi! How can I help you with ${orgName} today?`,
            position: 'bottom-right',
          },
        },
      })

      // Add user as admin member of their own org
      await tx.orgMember.create({
        data: { userId: user.id, orgId: org.id, role: 'admin' },
      })

      return { user, org }
    })

    return NextResponse.json(
      { data: { userId: result.user.id } },
      { status: 201 }
    )

  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}