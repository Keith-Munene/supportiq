/**
 * src/types/next-auth.d.ts — NextAuth Type Augmentation
 *
 * Extends NextAuth's built-in types to include our custom fields.
 * Without this, TypeScript would error when we access session.user.id or role.
 */

import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id:    string
      name?:  string | null
      email?: string | null
      image?: string | null
      role?:  string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id:   string
    role: string
  }
}