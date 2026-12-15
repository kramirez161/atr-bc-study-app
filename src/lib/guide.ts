import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Guide = { id: string; title: string; html: string; updated_at?: string }
const GKEY = 'atr.guides.v1'

function cached(): Guide[] | null {
  try {
    const raw = localStorage.getItem(GKEY)
    return raw ? (JSON.parse(raw) as Guide[]) : null
  } catch {
    return null
  }
}

/** Study guide pages: loaded from the database for people with access, cached for offline reading. */
export function useGuides(enabled: boolean) {
  const [state, setState] = useState(() => {
    const c = cached()
    return { guides: c ?? [], loading: !!supabase && enabled && !c, error: '' }
  })

  useEffect(() => {
    const sb = supabase
    if (!sb || !enabled) return
    let live = true
    const load = async () => {
      const { data, error } = await sb.from('guides').select('id, title, html, updated_at').eq('published', true).order('sort')
      if (!live) return
      if (error) {
        console.warn('guide load failed:', error.message)
        setState((s) => ({ ...s, loading: false, error: s.guides.length ? '' : error.message }))
        return
      }
      try {
        localStorage.setItem(GKEY, JSON.stringify(data))
      } catch {
        /* storage full: still show it */
      }
      setState({ guides: data as Guide[], loading: false, error: '' })
    }
    void load()
    const refresh = () => { if (document.visibilityState === 'visible') void load() }
    window.addEventListener('content-changed', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      live = false
      window.removeEventListener('content-changed', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [enabled])

  return state
}

/** Prepare an uploaded HTML guide: keep its own scripts (they run sandboxed), drop anything that loads remote code. */
export function prepareGuideHtml(raw: string): { title: string; html: string } {
  const doc = new DOMParser().parseFromString(raw, 'text/html')
  doc.querySelectorAll('script[src], iframe, object, embed, base, meta[http-equiv]').forEach((el) => el.remove())
  const title = (doc.querySelector('title')?.textContent || doc.querySelector('h1')?.textContent || 'Study guide').trim()
  return { title, html: '<!DOCTYPE html>\n' + doc.documentElement.outerHTML }
}
