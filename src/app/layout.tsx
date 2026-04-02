import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EHSCN Platform',
  description: 'Environmental Health & Safety Consultant Network',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
