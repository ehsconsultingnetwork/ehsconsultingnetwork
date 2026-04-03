import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import localFont from 'next/font/local'
import { StickyCTA } from '@/components/sections/sticky-cta'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
})

const montserrat = localFont({
  src: [
    { path: '../../public/fonts/Montserrat-Light.ttf', weight: '300', style: 'normal' },
    { path: '../../public/fonts/Montserrat-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../public/fonts/Montserrat-Medium.ttf', weight: '500', style: 'normal' },
    { path: '../../public/fonts/Montserrat-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: '../../public/fonts/Montserrat-Bold.ttf', weight: '700', style: 'normal' },
    { path: '../../public/fonts/Montserrat-ExtraBold.ttf', weight: '800', style: 'normal' },
  ],
  variable: '--font-montserrat',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'EHS Consulting Network — Vetted Safety Professionals, Nationwide',
  description:
    'Connect with vetted EHS consultants for safety audits, training, compliance, and policy development. The EHSCN platform matches your organization with experienced Environmental Health & Safety professionals nationwide.',
  openGraph: {
    title: 'EHS Consulting Network',
    description:
      'Connect with vetted EHS consultants for safety audits, training, compliance, and consulting — nationwide.',
    siteName: 'EHSCN',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${sora.variable} ${montserrat.variable}`}>
      <body className="bg-bg-primary text-text-primary font-body">
        {children}
        <StickyCTA />
      </body>
    </html>
  )
}
