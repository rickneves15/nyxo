import '@fontsource-variable/space-grotesk'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NYXO',
  description: 'Private reading and production workspace.',
  referrer: 'no-referrer',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
