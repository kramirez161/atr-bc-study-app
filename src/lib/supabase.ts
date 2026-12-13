import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** null in demo mode (no backend configured) */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const DEMO = !supabase

export const COURSE_URL = (import.meta.env.VITE_COURSE_URL as string) || 'https://prep.drkramirez.com'
export const CONTACT_URL = (import.meta.env.VITE_CONTACT_URL as string) || 'https://www.drkramirez.com/contact'
