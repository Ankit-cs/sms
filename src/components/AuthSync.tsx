'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { ensureUserInDb } from '@/app/actions'

export function AuthSync() {
  const { user } = useUser()

  useEffect(() => {
    async function sync() {
      if (!user) return
      const email = user.primaryEmailAddress?.emailAddress
      if (!email) return
      const displayName = user.fullName || user.username || email
      await ensureUserInDb(email, displayName, user.id, displayName)
      // Your app expects this key for data fetches
      try {
        localStorage.setItem('userEmail', email)
      } catch {}
    }
    sync()
  }, [user])

  return null
}
