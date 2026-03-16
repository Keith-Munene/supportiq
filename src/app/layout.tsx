/**
 * src/app/layout.tsx — Root Layout
 *
 * The outermost shell — wraps every page.
 * Sets HTML metadata, loads fonts, wraps app in Providers.
 */

import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'SupportIQ', template: '%s | SupportIQ' },
  description: 'AI-powered customer support platform. Automate support with your own knowledge base.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}