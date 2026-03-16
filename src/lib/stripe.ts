/**
 * src/lib/stripe.ts — Stripe Client
 *
 * Stripe is the payment processing service.
 * We use it for:
 * 1. Creating checkout sessions (user clicks "Upgrade to Pro")
 * 2. Customer portal (user manages their subscription)
 * 3. Webhooks (Stripe tells us when payments succeed/fail)
 *
 * IMPORTANT STRIPE CONCEPTS:
 *
 * Customer   — Represents a business in Stripe's system. We create one
 *              per Organisation and store their stripeCustomerId.
 *
 * Product    — What you're selling e.g. "SupportIQ Pro"
 *
 * Price      — How much the product costs e.g. $29/month.
 *              One product can have multiple prices (monthly, annual).
 *              We store the Price ID in the Plan model.
 *
 * Subscription — The active billing relationship between Customer and Price.
 *
 * Checkout Session — A Stripe-hosted payment page. We redirect users here
 *                    to enter card details. Stripe handles PCI compliance.
 *
 * Webhook    — Stripe sends HTTP POST requests to our /api/billing/webhook
 *              endpoint when events happen (payment succeeded, subscription
 *              cancelled, etc.). We update our database accordingly.
 */

import Stripe from 'stripe'

// The Stripe client — used in all billing API routes
// We pass the API version to ensure consistent behaviour
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
  // typescript: true gives us full TypeScript types for Stripe objects
  typescript: true,
})