import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Qromit — QR Code Manager',
  description: 'Generate, track, and redirect QR codes with real-time scan analytics.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
