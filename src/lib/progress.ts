import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import type { Attempt, CardState, Progress } from './types'

const KEY = 'atrbc.progress.v1'

const empty = (): Progress => ({ attempts: [], review: {}, cards: {}, exams: [], streakDays: [], updatedAt: 0 })

let state: Progress = load()
const listeners = new Set<() => void>()
let userId: string | null = null
let syncTimer: number | undefined

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty()
  } catch {
    return empty()
  }
}

function emit() {
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
  scheduleSync()
}

export function update(fn: (p: Progress) => Progress) {
  state = { ...fn(state), updatedAt: Date.now() }
  emit()
}

export function getProgress() {
  return state
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD local

/** Record an answer: attempts log, review queue, study streak. */
export function recordAnswer(qid: string, correct: boolean, mode: Attempt['mode']) {
  update((p) => {
    const review = { ...p.review }
    if (!correct) review[qid] = 0
    else if (qid in review) {
      review[qid] += 1
      if (review[qid] >= 2) delete review[qid] // answered right twice in a row: cleared
    }
    const d = today()
    const streakDays = p.streakDays.includes(d) ? p.streakDays : [...p.streakDays, d].slice(-400)
    return { ...p, attempts: [...p.attempts, { qid, correct, at: Date.now(), mode }].slice(-20000), review, streakDays }
  })
}

const BOX_DAYS = [0, 1, 2, 4, 8, 16]
export function rateCard(id: string, knew: boolean) {
  update((p) => {
    const cur: CardState = p.cards[id] ?? { box: 1, due: 0 }
    const box = knew ? Math.min(cur.box + 1, 5) : 1
    const due = Date.now() + (knew ? BOX_DAYS[box] : 0) * 86400000
    return { ...p, cards: { ...p.cards, [id]: { box, due } } }
  })
}

export function streak(p: Progress): number {
  const set = new Set(p.streakDays)
  let n = 0
  const d = new Date()
  if (!set.has(today())) d.setDate(d.getDate() - 1) // streak still alive if studied yesterday
  while (set.has(d.toLocaleDateString('en-CA'))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/* ---------- cloud sync (whole document, newest wins) ---------- */

export async function attachUser(id: string | null) {
  userId = id
  if (!supabase || !id) return
  const { data } = await supabase.from('progress').select('data, updated_at').eq('user_id', id).maybeSingle()
  const remote = data?.data as Progress | undefined
  if (remote && (remote.updatedAt ?? 0) > state.updatedAt) {
    state = { ...empty(), ...remote }
    localStorage.setItem(KEY, JSON.stringify(state))
    listeners.forEach((l) => l())
  } else {
    void pushNow()
  }
}

function scheduleSync() {
  if (!supabase || !userId) return
  window.clearTimeout(syncTimer)
  syncTimer = window.setTimeout(() => void pushNow(), 3000)
}

async function pushNow() {
  if (!supabase || !userId || !navigator.onLine) return
  await supabase.from('progress').upsert({ user_id: userId, data: state, updated_at: new Date().toISOString() })
}

window.addEventListener('online', () => void pushNow())

export function resetLocal() {
  state = empty()
  localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}
