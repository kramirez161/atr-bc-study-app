import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import QuestionView from '../components/QuestionView'
import { DIAGNOSTIC_SIZE, DOMAINS } from '../data/domains'
import { shuffle } from '../lib/content'
import { useApp } from '../lib/context'
import { getProgress, recordAnswer, update } from '../lib/progress'
import { pickPractice, pickWeighted } from '../lib/select'
import type { Question } from '../lib/types'

type Mode = 'practice' | 'diagnostic' | 'review'

function buildSet(mode: Mode, all: Question[], d: string, n: number): Question[] {
  const p = getProgress()
  if (mode === 'diagnostic') return pickWeighted(all, DIAGNOSTIC_SIZE)
  if (mode === 'review') return shuffle(all.filter((q) => q.id in p.review)).slice(0, 20)
  if (d === 'all') return pickWeighted(pickPractice(all, p, Math.max(n * 3, n)), n)
  return pickPractice(all.filter((q) => q.domain === d), p, n)
}

export default function Quiz() {
  const { mode = 'practice' } = useParams() as { mode: Mode }
  const [params] = useSearchParams()
  const { content } = useApp()
  const [set] = useState(() => buildSet(mode, content.questions, params.get('d') ?? 'all', Number(params.get('n') ?? 10)))
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [reveal, setReveal] = useState(false)
  const [results, setResults] = useState<boolean[]>([])

  const title = mode === 'diagnostic' ? 'Diagnostic quiz' : mode === 'review' ? 'Review missed' : 'Practice'

  if (!set.length) {
    return (
      <section>
        <h1>{title}</h1>
        <p>{content.loading ? 'Questions are still loading.' : 'No questions available here yet.'}</p>
        <Link className="button" to="/practice">Back</Link>
      </section>
    )
  }

  if (i >= set.length) {
    const right = results.filter(Boolean).length
    const per = DOMAINS.map((d) => {
      const idx = set.map((q, k) => (q.domain === d.id ? k : -1)).filter((k) => k >= 0)
      return { d, total: idx.length, right: idx.filter((k) => results[k]).length }
    }).filter((x) => x.total)
    return (
      <section>
        <h1>{title}: done</h1>
        <p className="big-score">{right} of {set.length} correct ({Math.round((right / set.length) * 100)}%)</p>
        <ul className="plain">
          {per.map((x) => <li key={x.d.id}>{x.d.short}: {x.right} of {x.total}</li>)}
        </ul>
        {mode === 'diagnostic' && <p>Your home screen now points you to your weakest area first. Aim for about 5 to 6 hours a week.</p>}
        <div className="stack">
          <Link className="button primary" to="/">Home</Link>
          <Link className="button" to="/practice">Another set</Link>
        </div>
      </section>
    )
  }

  const q = set[i]
  function check() {
    if (chosen === null) return
    const ok = chosen === q.answer
    recordAnswer(q.id, ok, mode)
    setResults((r) => [...r, ok])
    setReveal(true)
  }
  function next() {
    const last = i + 1 >= set.length
    if (last && mode === 'diagnostic') update((p) => ({ ...p, diagnosticDone: true }))
    setI(i + 1)
    setChosen(null)
    setReveal(false)
  }

  return (
    <section>
      <div className="quiz-head">
        <h1 className="h-small">{title}</h1>
        <span className="muted">{i + 1} / {set.length}</span>
      </div>
      <progress max={set.length} value={i} aria-label="Progress" />
      <QuestionView q={q} chosen={chosen} onChoose={setChosen} reveal={reveal} />
      <div className="actions">
        {!reveal ? (
          <button className="primary" disabled={chosen === null} onClick={check}>Check answer</button>
        ) : (
          <button className="primary" onClick={next} autoFocus>{i + 1 >= set.length ? 'See results' : 'Next question'}</button>
        )}
      </div>
    </section>
  )
}
