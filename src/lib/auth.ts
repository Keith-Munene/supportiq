/**
 * src/lib/auth.ts — NextAuth Configuration
 *
 * Handles authentication for the dashboard.
 * Uses JWT strategy — sessions are stored in encrypted cookies,
 * not the database. This means:
 * - No session table needed in the database
 * - Faster auth checks (no DB query per request)
 * - Sessions can't be revoked server-side (acceptable for most SaaS apps)
 *
 * CALLBACKS explained:
 * jwt()     → runs when token is created or accessed. We add user.id here.
 * session() → runs when useSession() or getServerSession() is called.
 *             We transfer id from token → session so components can use it.
 */

import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from './db'

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: '/login',
  },

  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        // Find user — select("+password") because password is excluded by default
        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        })

        if (!user || !user.password) {
          throw new Error('Invalid credentials')
        }

        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) throw new Error('Invalid credentials')

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // user is only defined on first sign-in
      if (user) {
        token.id   = user.id
        // @ts-ignore — role is our custom field
        token.role = user.role
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id   = token.id   as string
        // @ts-ignore — attach role to session
        session.user.role = token.role as string
      }
      return session
    },
  },
}