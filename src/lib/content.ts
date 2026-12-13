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
    if (!supabase || !enabled) return
    let live = true
    ;(async () => {
      const [qs, cs] = await Promise.all([
        supabase.from('questions').select('id, domain, subtopic, stem, options, answer, rationale, difficulty').eq('published', true),
        supabase.from('flashcards').select('id, domain, front, back').eq('published', true),
      ])
      if (!live) return
      if (qs.error || cs.error) {
        setC((prev) => ({ ...prev, loading: false }))
        return
      }
      localStorage.setItem(QKEY, JSON.stringify(qs.data))
      localStorage.setItem(CKEY, JSON.stringify(cs.data))
      setC({ questions: qs.data as Question[], cards: cs.data as Flashcard[], loading: false, fromCache: false })
    })()
    return () => {
      live = false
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
