import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { attachUser } from './progress'
import type { Access } from './types'

const AKEY = 'atrbc.access.v1'

export interface AuthState {
  ready: boolean
  session: Session | null
  email: string | null
  access: Access | null
  isAdmin: boolean
  /** true when access could only be read from the offline cache */
  offline: boolean
}

export function daysLeft(a: Access | null): number {
  if (!a) return 0
  return Math.ceil((new Date(a.expires_at).getTime() - Date.now()) / 86400000)
}

export const hasActiveAccess = (a: Access | null) => !!a && new Date(a.expires_at).getTime() > Date.now()

export function useAuth(): AuthState & { refresh: () => void } {
  const [s, setS] = useState<AuthState>({ ready: !supabase, session: null, email: null, access: null, isAdmin: false, offline: false })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!supabase) return
    const sb = supabase
    let live = true

    async function load(session: Session | null) {
      if (!session) {
        void attachUser(null)
        if (live) setS({ ready: true, session: null, email: null, access: null, isAdmin: false, offline: false })
        return
      }
      const email = session.user.email ?? null
      try {
        const [acc, adm] = await Promise.all([sb.rpc('my_access'), sb.rpc('is_admin')])
        if (acc.error) throw acc.error
        const access = (Array.isArray(acc.data) ? acc.data[0] : acc.data) ?? null
        localStorage.setItem(AKEY, JSON.stringify(access))
        void attachUser(session.user.id)
        if (live) setS({ ready: true, session, email, access, isAdmin: adm.data === true, offline: false })
      } catch {
        // offline: trust the last known access (it still carries its own end date)
        let access: Access | null = null
        try {
          access = JSON.parse(localStorage.getItem(AKEY) ?? 'null')
        } catch {
          /* ignore */
        }
        if (live) setS({ ready: true, session, email, access, isAdmin: false, offline: true })
      }
    }

    sb.auth.getSession().then(({ data }) => load(data.session))
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => void load(session))
    return () => {
      live = false
      sub.subscription.unsubscribe()
    }
  }, [tick])

  return { ...s, refresh: () => setTick((t) => t + 1) }
}

export async function sendCode(email: string) {
  if (!supabase) return { error: null }
  return supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } })
}

export async function verifyCode(email: string, token: string) {
  if (!supabase) return { error: null }
  return supabase.auth.verifyOtp({ email, token, type: 'email' })
}

export async function signOut() {
  localStorage.removeItem(AKEY)
  await supabase?.auth.signOut()
}
