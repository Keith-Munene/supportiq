/**
 * src/types/index.ts — All TypeScript Interfaces
 *
 * Single source of truth for all type definitions.
 * Every component and API route imports types from here.
 */

// ── Plan tiers ──
export type PlanName = 'Free' | 'Pro' | 'Enterprise'

export interface Plan {
  id: string
  name: PlanName
  price: number
  messagesPerMonth: number
  knowledgeDocs: number
  apiKeys: number
  features: string[]
  stripePriceId?: string | null
}

// ── Organisation (tenant) ──
export interface Organisation {
  id: string
  name: string
  slug: string
  planId: string
  plan?: Plan
  stripeCustomerId?: string | null
  widgetSettings: WidgetSettings
  createdAt: string
}

// ── Widget customisation settings ──
export interface WidgetSettings {
  primaryColor?: string    // Accent color of the chat widget
  botName?: string         // Name displayed in the widget header
  greeting?: string        // First message shown to customers
  position?: 'bottom-right' | 'bottom-left'
}

// ── User ──
export interface User {
  id: string
  email: string
  name: string
  avatar?: string | null
  role: 'user' | 'admin'
  createdAt: string
}

// ── Subscription ──
export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'trialing' | 'none'

export interface Subscription {
  id: string
  status: SubscriptionStatus
  currentPeriodEnd: string
  plan: Plan
}

// ── API Key ──
export interface ApiKey {
  id: string
  name: string
  // key is only returned once at creation — after that it's masked
  key?: string
  lastUsed?: string | null
  createdAt: string
}

// ── Knowledge document ──
export interface KnowledgeDoc {
  id: string
  title: string
  content: string
  category: string
  createdAt: string
  updatedAt: string
}

// ── Conversation ──
export interface Conversation {
  id: string
  sessionId: string
  status: 'open' | 'resolved'
  satisfaction?: number | null
  createdAt: string
  updatedAt: string
  // Joined fields
  _count?: { messages: number }
  messages?: Message[]
}

// ── Message ──
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  tokensUsed: number
  createdAt: string
}

// ── Analytics ──
export interface AnalyticsData {
  totalConversations: number
  totalMessages: number
  totalTokensUsed: number
  avgSatisfaction: number | null
  resolvedRate: number
  // Daily breakdown for the chart
  dailyUsage: DailyUsage[]
}

export interface DailyUsage {
  date: string
  messages: number
  tokens: number
  conversations: number
}

// ── Dashboard stats ──
export interface DashboardStats {
  totalConversations: number
  messagesThisMonth: number
  tokensUsedThisMonth: number
  tokensLimit: number
  satisfactionScore: number | null
  recentConversations: Conversation[]
}

// ── Admin stats ──
export interface AdminStats {
  totalUsers: number
  totalOrgs: number
  activeSubscriptions: number
  mrr: number             // Monthly Recurring Revenue in USD
  totalMessages: number
  newUsersThisMonth: number
}

// ── API response wrapper ──
export interface ApiResponse<T> {
  data?: T
  error?: string
}