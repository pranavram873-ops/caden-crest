'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    try {
      const trimmedId = identifier.trim()
      // If identifier doesn't contain '@', treat it as a username and map to @cadencrest.com
      const emailToUse = trimmedId.includes('@')
        ? trimmedId
        : `${trimmedId.toLowerCase()}@cadencrest.com`

      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password,
      })

      if (error) {
        setErrorMsg(error.message)
      } else {
        router.push('/dashboard')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-light-surface">
      <div className="w-full max-w-[400px] flex flex-col gap-6">
        {/* Brand Mark */}
        <div className="flex items-center justify-center gap-3">
          <img
            src="https://prod-files-secure.s3.us-west-2.amazonaws.com/97495568-d055-4682-8bc3-36c53e085c60/88e390c9-9430-4e0e-9489-32204c35e4e5/image.png"
            alt="Caden Crest logo"
            className="w-10 h-10 object-contain rounded-sm border border-light-outline-variant bg-light-surface"
          />
          <div>
            <span className="font-headline text-title-md text-light-on-surface tracking-wide block leading-tight">CADEN CREST</span>
            <span className="font-label text-label-sm text-accent-gold-text tracking-widest block leading-tight">STITCHFLOW</span>
          </div>
        </div>

        {/* Centered Login Card */}
        <section aria-labelledby="login-heading" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
          <h1 id="login-heading" className="font-headline text-headline-lg text-light-on-surface">Sign in</h1>

          {errorMsg && (
            <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-body-md">
              {errorMsg}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleLogin}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Username or Email</span>
              <input
                type="text"
                name="identifier"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. owner or owner@cadencrest.com"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">Password</label>
                <Link href="#" className="font-label text-label-sm text-accent-gold-text hover:underline">Forgot password?</Link>
              </div>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-3.5 pr-11 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 w-8 h-8 rounded flex items-center justify-center text-light-outline hover:text-light-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
              <span className="font-body text-body-md text-light-on-surface-variant">Remember me on this device</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors disabled:opacity-50"
            >
              <span className="font-label text-label-lg">{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="border-t border-light-outline-variant pt-5 flex items-center justify-center gap-2">
            <Link href="/signup" className="font-label text-label-md text-light-primary hover:underline">Create an account</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
