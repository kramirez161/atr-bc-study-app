import { useEffect, useState } from 'react'
import { SAMPLE_CARDS, SAMPLE_QUESTIONS } from '../data/samples'
import { supabase } from './supabase'
import type { Flashcard, Question } from './types'

const QKEY = 'atrbc.questions.v1'
const CKEY = 'atrbc.cards.v1'

export interface Content {
  questions: Question[]
  cards: Flashcard[]
  loading: boolean
  fromCache: boolean
}

function cached<T>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : null
  } catch {
    return null
  }
}

/** Questions and flashcards: from the database when signed in with access, cached for offline use. */
export function useContent(enabled: boolean): Content {
  const [c, setC] = useState<Content>(() => {
    if (!supabase) return { questions: SAMPLE_QUESTIONS, cards: SAMPLE_CARDS, loading: false, fromCache: false }
    const q = cached<Question>(QKEY)
    const k = cached<Flashcard>(CKEY)
    return { questions: q ?? [], cards: k ?? [], loading: !q, fromCache: !!q }
  })

  useEffect(() => {
    const sb = supabase
    if (!sb || !enabled) return
    let live = true
    const load = async () => {
      const [qs, cs] = await Promise.all([
        sb.from('questions').select('id, domain, subtopic, stem, options, answer, rationale, difficulty').eq('published', true),
        sb.from('flashcards').select('id, domain, front, back').eq('published', true),
      ])
      if (!live) return
      // Load each list on its own, so a problem with flashcards can't hide the questions.
      if (qs.error) console.warn('questions load failed:', qs.error.message)
      if (cs.error) console.warn('flashcards load failed:', cs.error.message)
      if (qs.error && cs.error) {
        setC((prev) => ({ ...prev, loading: false }))
        return
      }
      setC((prev) => {
        const questions = qs.error ? prev.questions : (qs.data as Question[])
        const cards = cs.error ? prev.cards : (cs.data as Flashcard[])
        localStorage.setItem(QKEY, JSON.stringify(questions))
        localStorage.setItem(CKEY, JSON.stringify(cards))
        return { questions, cards, loading: false, fromCache: false }
      })
    }
    void load()
    // Refresh after an admin upload, and when the app comes back to the foreground.
    const refresh = () => { if (document.visibilityState === 'visible') void load() }
    window.addEventListener('content-changed', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      live = false
      window.removeEventListener('content-changed', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [enabled])

  return c
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
