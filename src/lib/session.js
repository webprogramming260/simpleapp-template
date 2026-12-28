import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

export const SessionContext = createContext({ user: null, isAdmin: false, ready: false })

// const { user, isAdmin } = useSession()
// Use these to decide what to show. They don't protect anything: anyone can
// change code running in their own browser. The database policies protect data.
export const useSession = () => useContext(SessionContext)

// Called once, in App.jsx.
export function useSessionState() {
  const [session, setSession] = useState(undefined)
  const [adminId, setAdminId] = useState(null)
  const user = session?.user ?? null
  const userId = user?.id

  useEffect(() => {
    // Fires right away with the saved session, then on every sign-in and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return undefined
    let current = true
    supabase.rpc('has_role', { p_predicate: 'admin', p_object: '*' })
      .then(({ data }) => current && setAdminId(data ? userId : null))
    return () => { current = false }
  }, [userId])

  return { user, isAdmin: Boolean(userId) && adminId === userId, ready: session !== undefined }
}
