import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Smart Booking System | AI-Powered Booking & Preference Management',
  description: 'Intelligent booking assistant with AI reasoning, personalized responses, and multi-channel support',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
