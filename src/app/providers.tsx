/**
 * src/app/providers.tsx — Client-Side Providers
 *
 * 'use client' is needed because SessionProvider uses React context
 * internally — which only works in client components.
 *
 * We keep this as a thin wrapper so the root layout.tsx can stay
 * a Server Component (better performance).
 */

'use client'

import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'react-hot-toast'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {/* Global toast notifications — available anywhere via toast() */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#18181b',
            color: '#fafafa',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '8px',
            fontSize: '13px',
            fontFamily: 'Geist, system-ui, sans-serif',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#18181b' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#18181b' } },
        }}
      />
      {children}
    </SessionProvider>
  )
}