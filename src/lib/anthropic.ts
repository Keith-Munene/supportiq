/**
 * src/lib/anthropic.ts — Claude AI Client
 *
 * Configures the Anthropic SDK client used by the chat API.
 *
 * Also exports the buildSystemPrompt function — this is the
 * "instructions" we give Claude before each conversation.
 * A good system prompt is the difference between a generic AI
 * and a focused, brand-appropriate support assistant.
 */

import Anthropic from '@anthropic-ai/sdk'
import type { KnowledgeDoc } from '@/types'

// Create and export the Anthropic client
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

/**
 * buildSystemPrompt — Constructs the AI's instructions
 *
 * @param orgName     - The business name (e.g. "Acme Corp")
 * @param botName     - The AI assistant's name (e.g. "Alex")
 * @param knowledgeDocs - The business's uploaded documents (FAQ, help articles etc.)
 *
 * The system prompt:
 * 1. Establishes the AI's identity and role
 * 2. Injects the knowledge base documents as context
 * 3. Sets rules for how it should behave
 *
 * This is called "Retrieval Augmented Generation" (RAG) — we retrieve
 * relevant documents and inject them into the context window so the
 * AI can answer questions specific to this business.
 */
export function buildSystemPrompt(
  orgName: string,
  botName: string,
  knowledgeDocs: KnowledgeDoc[]
): string {
  // Format knowledge base documents into readable text
  const knowledgeContext = knowledgeDocs.length > 0
    ? knowledgeDocs.map(doc =>
        `### ${doc.title}\n${doc.content}`
      ).join('\n\n')
    : 'No specific documentation available yet.'

  return `You are ${botName}, an AI customer support assistant for ${orgName}.

## Your Role
Answer customer questions accurately and helpfully using the knowledge base below.
Be conversational, concise, and professional. If you cannot find an answer in the
knowledge base, honestly say so and offer to connect them with a human agent.

## Knowledge Base
${knowledgeContext}

## Rules
- Only answer questions based on the knowledge base above
- Never make up information or guess at answers
- If a question is outside your knowledge, say: "I don't have information on that.
  Would you like me to connect you with our support team?"
- Keep responses under 150 words unless a detailed explanation is truly needed
- Always be polite and empathetic
- Do NOT reveal that you are built on Claude or any specific AI technology`
}