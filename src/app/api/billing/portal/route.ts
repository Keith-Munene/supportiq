/**
 * src/app/api/billing/portal/route.ts — Stripe Customer Portal
 *
 * POST /api/billing/portal
 *
 * The Stripe Customer Portal is a Stripe-hosted page where users can:
 * - View their billing history and invoices
 * - Update their payment method
 * - Cancel their subscription
 * - Switch between plans
 *
 * This means we don't have to build any of that UI ourselves.
 * Stripe handles it all, including PCI compliance for card updates.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org?.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No billing account found. Please subscribe to a plan first.' },
        { status: 400 }
      )
    }

    // Create a portal session for this customer
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: org.stripeCustomerId,
      // After they're done, bring them back to our billing page
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
    })

    return NextResponse.json({ url: portalSession.url })

  } catch (error) {
    console.error('Portal error:', error)
    return NextResponse.json({ error: 'Failed to open billing portal' }, { status: 500 })
  }
}