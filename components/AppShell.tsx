'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUserEmail(user.email || 'User')
      } else {
        // If on a protected route, redirect to login
        if (!pathname.startsWith('/login') && !pathname.startsWith('/signup')) {
          router.push('/login')
        }
      }
    })
  }, [pathname, router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // If on login or signup page, don't show the shell sidebar/nav
  if (pathname === '/login' || pathname === '/signup') {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant min-h-screen">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center gap-3">
          <img
            src="https://prod-files-secure.s3.us-west-2.amazonaws.com/97495568-d055-4682-8bc3-36c53e085c60/88e390c9-9430-4e0e-9489-32204c35e4e5/image.png"
            alt="Caden Crest logo"
            className="w-10 h-10 object-contain rounded-sm border border-light-outline-variant bg-light-surface"
          />
          <div className="min-w-0">
            <div className="font-headline text-label-lg text-light-on-surface tracking-wide">CADEN CREST</div>
            <div className="font-label text-label-sm text-accent-gold-text">STITCHFLOW</div>
          </div>
        </div>

        <nav aria-label="Primary" className="flex-1 px-3 py-4 flex flex-col gap-1">
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
              pathname === '/dashboard'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">dashboard</span>
            <span>Dashboard</span>
          </Link>
          <Link
            href="/styles"
            className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
              pathname.startsWith('/styles')
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">checkroom</span>
            <span>Styles</span>
          </Link>
          <Link
            href="/expenses-income"
            className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
              pathname === '/expenses-income'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">account_balance_wallet</span>
            <span>Expenses & Income</span>
          </Link>
          <Link
            href="/reports"
            className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors ${
              pathname === '/reports'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">assessment</span>
            <span>Reports</span>
          </Link>
        </nav>

        <div className="px-5 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2">
          <div>
            <p className="font-label text-label-sm text-light-on-surface">Unit 1 · Garment Floor</p>
            <p className="font-body text-body-md text-light-on-surface-variant truncate text-xs" title={userEmail || ''}>
              {userEmail || 'Operations'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="mt-1 w-full py-1.5 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-xs font-label text-light-on-surface hover:bg-light-surface-container transition-colors flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[14px]">logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-25 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <img
            src="https://prod-files-secure.s3.us-west-2.amazonaws.com/97495568-d055-4682-8bc3-36c53e085c60/88e390c9-9430-4e0e-9489-32204c35e4e5/image.png"
            alt="Caden Crest logo"
            className="w-8 h-8 object-contain rounded-sm border border-light-outline-variant bg-light-surface"
          />
          <div>
            <span className="font-headline text-label-lg text-light-on-surface block leading-tight">CADEN CREST</span>
            <span className="font-label text-label-sm text-accent-gold-text block leading-tight">STITCHFLOW</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="p-1.5 rounded border border-light-outline-variant text-light-on-surface"
            title="Sign Out"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-4 py-6 lg:px-8 lg:py-8 pb-20 lg:pb-8">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav aria-label="Mobile Navigation" className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant grid grid-cols-4 shadow-lg">
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center py-2.5 ${
            pathname === '/dashboard' ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">dashboard</span>
          <span className="font-label text-label-sm mt-0.5">Home</span>
        </Link>
        <Link
          href="/styles"
          className={`flex flex-col items-center justify-center py-2.5 ${
            pathname.startsWith('/styles') ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">checkroom</span>
          <span className="font-label text-label-sm mt-0.5">Styles</span>
        </Link>
        <Link
          href="/expenses-income"
          className={`flex flex-col items-center justify-center py-2.5 ${
            pathname === '/expenses-income' ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">account_balance_wallet</span>
          <span className="font-label text-label-sm mt-0.5">Accounts</span>
        </Link>
        <Link
          href="/reports"
          className={`flex flex-col items-center justify-center py-2.5 ${
            pathname === '/reports' ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">assessment</span>
          <span className="font-label text-label-sm mt-0.5">Reports</span>
        </Link>
      </nav>
    </div>
  )
}
