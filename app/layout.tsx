import type { Metadata } from 'next'
import './globals.css'
import AppShell from '@/components/AppShell'

export const metadata: Metadata = {
  title: 'STITCHFLOW — Caden Crest Garment Workshop Management',
  description: 'Production-ready garment workshop management system for Caden Crest.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@500;600;700&family=Source+Code+Pro:wght@500&family=Source+Sans+3:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet" />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
