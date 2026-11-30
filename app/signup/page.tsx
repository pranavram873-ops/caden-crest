'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function SignUpPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      const cleanUsername = username.trim().toLowerCase()
      if (!cleanUsername || cleanUsername.includes('@') || cleanUsername.includes(' ')) {
        setErrorMsg('Please enter a valid username (no spaces or @ symbol).')
        setLoading(false)
        return
      }

      const emailToUse = `${cleanUsername}@cadencrest.com`

      const { data, error } = await supabase.auth.signUp({
        email: emailToUse,
        password,
      })

      if (error) {
        setErrorMsg(error.message)
      } else {
        if (data.user) {
          await supabase.from('profiles').insert({
            id: data.user.id,
            username: cleanUsername,
          })
        }
        setSuccessMsg('Account created successfully! Redirecting to dashboard...')
        setTimeout(() => {
          router.push('/dashboard')
        }, 1500)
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

        {/* Centered SignUp Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Create Account</h1>

          {errorMsg && (
            <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-body-md">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded bg-success-container text-on-success-container text-body-md">
              {successMsg}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSignUp}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Username</span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. owner or manager1"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface">Password</label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors disabled:opacity-50"
            >
              <span className="font-label text-label-lg">{loading ? 'Creating...' : 'Register Workspace'}</span>
            </button>
          </form>

          <div className="border-t border-light-outline-variant pt-5 flex items-center justify-center gap-2">
            <span className="text-body-md text-light-on-surface-variant">Already have an account?</span>
            <Link href="/login" className="font-label text-label-md text-light-primary hover:underline">Sign In</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
