'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    })
  }, [router])

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Loading STITCHFLOW...</h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-2">Caden Crest Garment Workshop Management</p>
      </div>
    </div>
  )
}
