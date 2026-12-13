import { DOMAINS } from '../data/domains'
import { shuffle } from './content'
import type { DomainId, Progress, Question } from './types'

/** Pick n questions spread across domains by exam weight (or fewer if the bank is small). */
export function pickWeighted(all: Question[], n: number): Question[] {
  const byDomain = new Map<DomainId, Question[]>()
  for (const d of DOMAINS) byDomain.set(d.id, shuffle(all.filter((q) => q.domain === d.id)))
  const out: Question[] = []
  for (const d of DOMAINS) out.push(...byDomain.get(d.id)!.slice(0, Math.round(n * d.weight)))
  // top up from leftovers if rounding or thin domains left us short
  if (out.length < n) {
    const used = new Set(out.map((q) => q.id))
    out.push(...shuffle(all.filter((q) => !used.has(q.id))).slice(0, n - out.length))
  }
  return shuffle(out.slice(0, n))
}

/** Unseen first, then most-missed, for practice sets. */
export function pickPractice(all: Question[], p: Progress, n: number): Question[] {
  const seen = new Map<string, { n: number; wrong: number }>()
  for (const a of p.attempts) {
    const s = seen.get(a.qid) ?? { n: 0, wrong: 0 }
    s.n++
    if (!a.correct) s.wrong++
    seen.set(a.qid, s)
  }
  const scored = shuffle(all).map((q) => {
    const s = seen.get(q.id)
    return { q, score: !s ? 0 : 1 + s.n - s.wrong * 2 }
  })
  scored.sort((a, b) => a.score - b.score)
  return scored.slice(0, n).map((x) => x.q)
}

export interface DomainStat {
  id: DomainId
  answered: number
  correct: number
  /** accuracy over the most recent 40 answers, 0..1, null if under 5 answers */
  recent: number | null
}

export function domainStats(all: Question[], p: Progress): DomainStat[] {
  const dom = new Map(all.map((q) => [q.id, q.domain]))
  return DOMAINS.map((d) => {
    const mine = p.attempts.filter((a) => dom.get(a.qid) === d.id)
    const last = mine.slice(-40)
    return {
      id: d.id,
      answered: mine.length,
      correct: mine.filter((a) => a.correct).length,
      recent: last.length >= 5 ? last.filter((a) => a.correct).length / last.length : null,
    }
  })
}

/** Weighted readiness across domains (0..100), null until every domain has some data. */
export function readiness(stats: DomainStat[]): number | null {
  if (stats.some((s) => s.recent === null)) return null
  return Math.round(DOMAINS.reduce((sum, d) => sum + d.weight * (stats.find((s) => s.id === d.id)!.recent ?? 0), 0) * 100)
}
