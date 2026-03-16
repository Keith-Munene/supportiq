/**
 * prisma/seed.ts — Database Seed Script
 *
 * Creates the three subscription plans in the database.
 *
 * WHY DO WE NEED THIS?
 * When a user registers, we automatically assign them the Free plan.
 * If the Free plan doesn't exist in the database yet, registration fails.
 * This script creates all three plans so the app works from day one.
 *
 * HOW TO RUN:
 *   npx ts-node prisma/seed.ts
 *
 * THE stripePriceId FIX:
 * PostgreSQL treats each NULL as a unique value when a column has
 * a @unique constraint. So if two plans both have stripePriceId = null,
 * the second upsert fails with "Unique constraint failed".
 *
 * Fix: only include stripePriceId in the data when it has a real value.
 * We use the spread operator with a conditional to add the field only
 * when the environment variable is actually set.
 */

import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const plans = [
    {
      name:             'Free',
      price:            0,
      messagesPerMonth: 100,
      knowledgeDocs:    5,
      apiKeys:          1,
      features:         ['100 AI messages/month', '5 knowledge documents', '1 API key', 'Basic analytics', 'Community support'],
      stripePriceId:    undefined as string | undefined,
    },
    {
      name:             'Pro',
      price:            29,
      messagesPerMonth: 5000,
      knowledgeDocs:    50,
      apiKeys:          5,
      features:         ['5,000 AI messages/month', '50 knowledge documents', '5 API keys', 'Advanced analytics', 'Priority support', 'Custom widget branding'],
      stripePriceId:    process.env.STRIPE_PRO_PRICE_ID || undefined,
    },
    {
      name:             'Enterprise',
      price:            99,
      messagesPerMonth: 50000,
      knowledgeDocs:    500,
      apiKeys:          20,
      features:         ['50,000 AI messages/month', '500 knowledge documents', '20 API keys', 'Full analytics suite', 'Dedicated support', 'SLA guarantee', 'Custom AI training'],
      stripePriceId:    process.env.STRIPE_ENTERPRISE_PRICE_ID || undefined,
    },
  ]

  for (const plan of plans) {
    // Only include stripePriceId in the data object if it has a real value.
    // This prevents the NULL unique constraint violation in PostgreSQL —
    // the database treats two NULL values as conflicting unique entries.
    const data = {
      name:             plan.name,
      price:            plan.price,
      messagesPerMonth: plan.messagesPerMonth,
      knowledgeDocs:    plan.knowledgeDocs,
      apiKeys:          plan.apiKeys,
      features:         plan.features,
      ...(plan.stripePriceId && { stripePriceId: plan.stripePriceId }),
    }

    const created = await db.plan.upsert({
      where:  { name: plan.name },
      update: data,
      create: data,
    })

    console.log(`Plan created: ${created.name} ($${created.price}/month)`)
  }

  console.log('Seeding complete!')
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })