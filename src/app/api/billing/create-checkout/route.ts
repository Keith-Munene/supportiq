/**
 * src/app/api/billing/create-checkout/route.ts
 *
 * POST /api/billing/create-checkout
 *
 * Creates a Stripe Checkout Session — a temporary, Stripe-hosted
 * payment page where the user enters their card details.
 *
 * FLOW:
 * 1. User clicks "Upgrade to Pro" in the billing page
 * 2. Frontend calls POST /api/billing/create-checkout
 * 3. We create a Stripe checkout session with the plan's price ID
 * 4. We return the checkout session URL
 * 5. Frontend redirects user to that Stripe URL
 * 6. User fills in card details on Stripe's secure page
 * 7. Stripe charges the card and redirects back to /dashboard/billing
 * 8. Stripe also sends a webhook to /api/billing/webhook
 * 9. Our webhook handler updates the org's subscription in the database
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

    const { planId } = await request.json()

    // Get the plan being upgraded to
    const plan = await db.plan.findUnique({ where: { id: planId } })
    if (!plan?.stripePriceId) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    }

    // Get the user's organisation
    const org = await db.organisation.findUnique({
      where: { ownerId: session.user.id },
    })

    if (!org) {
      return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })
    }

    // Get or create a Stripe customer for this organisation
    // We store stripeCustomerId so we don't create duplicates
    let stripeCustomerId = org.stripeCustomerId

    if (!stripeCustomerId) {
      // First time upgrading — create a Stripe customer
      const customer = await stripe.customers.create({
        email: session.user.email!,
        name: org.name,
        metadata: {
          orgId: org.id,  // Store our internal ID for webhook lookup
        },
      })
      stripeCustomerId = customer.id

      // Save the Stripe customer ID to our database
      await db.organisation.update({
        where: { id: org.id },
        data: { stripeCustomerId },
      })
    }

    // Create the Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',           // Recurring subscription, not one-time
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.stripePriceId,  // The Stripe price ID from our Plan record
          quantity: 1,
        },
      ],
      // After payment, redirect here
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=true`,
      // If user cancels, redirect here
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?canceled=true`,
      metadata: {
        orgId: org.id,
        planId: plan.id,
      },
    })

    // Return the checkout URL to the frontend
    return NextResponse.json({ url: checkoutSession.url })

  } catch (error) {
    console.error('Create checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 })
  }
}