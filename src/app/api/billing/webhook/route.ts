/**
 * src/app/api/billing/webhook/route.ts — Stripe Webhook Handler
 *
 * POST /api/billing/webhook
 *
 * This is the MOST IMPORTANT billing file. Stripe calls this endpoint
 * whenever something happens with a subscription (payment succeeded,
 * subscription cancelled, etc.).
 *
 * WHY WEBHOOKS?
 * After the user pays on Stripe's page, we need to update our database.
 * We can't trust the redirect URL (user could manipulate it).
 * Instead, Stripe sends a signed HTTP request directly to our server.
 * We verify the signature to confirm it's genuinely from Stripe.
 *
 * EVENTS WE HANDLE:
 * - checkout.session.completed    → New subscription created (after first payment)
 * - invoice.payment_succeeded     → Monthly payment went through
 * - customer.subscription.deleted → Subscription was cancelled
 * - customer.subscription.updated → Plan changed or status updated
 *
 * IMPORTANT: This route must NOT verify authentication with getServerSession().
 * Stripe is calling it directly — there's no user session.
 * Instead we verify the Stripe webhook signature.
 */

import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { db } from '@/lib/db'
import Stripe from 'stripe'

// Tell Next.js NOT to parse this request body as JSON
// Stripe signature verification requires the raw bytes
export const config = { api: { bodyParser: false } }

export async function POST(request: NextRequest) {
  // Get the raw request body as text (not parsed JSON)
  const body = await request.text()

  // Get the Stripe signature from the request header
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    // constructEvent verifies the signature using our webhook secret
    // If the signature is invalid, it throws an error
    // This prevents attackers from sending fake webhook events
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // ── Handle each event type ──
  try {
    switch (event.type) {

      // ── New subscription created after checkout ──
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.CheckoutSession
        const { orgId, planId } = session.metadata ?? {}

        if (!orgId || !planId) break

        // Get the subscription from Stripe for full details
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        )

        // Create or update the subscription record in our database
        await db.subscription.upsert({
          where: { orgId },
          update: {
            stripeSubscriptionId: subscription.id,
            status: subscription.status,
            planId,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
          create: {
            orgId,
            planId,
            stripeSubscriptionId: subscription.id,
            status: subscription.status,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        })

        // Update the org's plan
        await db.organisation.update({
          where: { id: orgId },
          data: { planId },
        })

        console.log(`✅ Subscription created for org: ${orgId}`)
        break
      }

      // ── Monthly payment succeeded ──
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = invoice.subscription as string

        // Find the subscription in our DB by Stripe's subscription ID
        const sub = await db.subscription.findUnique({
          where: { stripeSubscriptionId: subscriptionId },
        })

        if (sub) {
          // Get updated subscription details from Stripe
          const stripeSub = await stripe.subscriptions.retrieve(subscriptionId)

          await db.subscription.update({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              status: 'active',
              currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
            },
          })
        }
        break
      }

      // ── Subscription cancelled ──
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        // Find the org and downgrade to free plan
        const sub = await db.subscription.findUnique({
          where: { stripeSubscriptionId: subscription.id },
        })

        if (sub) {
          await db.subscription.update({
            where: { stripeSubscriptionId: subscription.id },
            data: { status: 'canceled' },
          })

          // Downgrade org to Free plan
          const freePlan = await db.plan.findFirst({ where: { name: 'Free' } })
          if (freePlan) {
            await db.organisation.update({
              where: { id: sub.orgId },
              data: { planId: freePlan.id },
            })
          }
        }
        break
      }

      // ── Subscription status updated (e.g. payment failed → past_due) ──
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription

        await db.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        })
        break
      }
    }

    // Acknowledge receipt — Stripe retries if we don't respond with 200
    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}