/**
 * src/app/api/admin/users/route.ts — Admin: User Management
 *
 * GET /api/admin/users
 *
 * Only accessible by users with role === "admin".
 * Returns all users with their org and subscription info.
 *
 * This powers the admin panel's user table where you can see:
 * - Every registered user
 * - Their organisation and current plan
 * - When they signed up
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// Middleware: verify the requester is an admin
async function requireAdmin() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return { error: 'Unauthorized', status: 401 }
  }

  // @ts-ignore — role is attached in our auth callback
  if (session.user.role !== 'admin') {
    // Return 404 instead of 403 — don't reveal that this endpoint exists
    return { error: 'Not found', status: 404 }
  }

  return { session }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin()
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const limit = 20
    const skip = (page - 1) * limit
    const search = searchParams.get('search') ?? ''

    // Fetch users with their org and plan info
    const [users, total] = await Promise.all([
      db.user.findMany({
        where: search
          ? {
              OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { name:  { contains: search, mode: 'insensitive' } },
              ],
            }
          : undefined,
        include: {
          ownedOrg: {
            include: {
              plan: true,
              subscription: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        // Never return passwords
        select: {
          id:        true,
          email:     true,
          name:      true,
          role:      true,
          avatar:    true,
          createdAt: true,
          ownedOrg: {
            select: {
              id:   true,
              name: true,
              plan: { select: { name: true, price: true } },
              subscription: { select: { status: true } },
            },
          },
        },
      }),

      db.user.count({
        where: search
          ? {
              OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { name:  { contains: search, mode: 'insensitive' } },
              ],
            }
          : undefined,
      }),
    ])

    return NextResponse.json({
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })

  } catch (error) {
    console.error('Admin users error:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}