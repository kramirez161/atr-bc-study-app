import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QuestionView from '../components/QuestionView'
import { DOMAINS, EXAM } from '../data/domains'
import { useApp } from '../lib/context'
import { recordAnswer, update, useProgress } from '../lib/progress'
import { pickWeighted } from '../lib/select'
import type { DomainId, ExamResult, Question } from '../lib/types'

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export default function Exam() {
  const { content } = useApp()
  const p = useProgress()
  const ex = p.activeExam
  const [review, setReview] = useState<ExamResult | null>(null)

  if (review) return <Results r={review} />
  if (!ex) return <Start bank={content.questions} lastId={p.exams.at(-1)?.id} onShowLast={() => setReview(p.exams.at(-1)!)} />
  return <Running bank={content.questions} onDone={setReview} />
}

function Start({ bank, lastId, onShowLast }: { bank: Question[]; lastId?: string; onShowLast: () => void }) {
  const size = Math.min(EXAM.questions, bank.length)
  const minutes = Math.max(10, Math.round((EXAM.minutes * size) / EXAM.questions))
  function begin() {
    const qs = pickWeighted(bank, size)
    update((p) => ({
      ...p,
      activeExam: { id: crypto.randomUUID(), qids: qs.map((q) => q.id), answers: {}, flagged: [], startedAt: Date.now(), durationMin: minutes, current: 0 },
    }))
  }
  return (
    <section>
      <h1>Timed practice exam</h1>
      <p>
        {size} questions in {Math.floor(minutes / 60)} hr {minutes % 60} min, spread across the six domains by their exam weight.
        {size < EXAM.questions && <> The full exam has {EXAM.questions} questions in 3 hr 30 min; this one is shorter because the question bank is still growing.</>}
      </p>
      <ul className="plain">
        <li>The timer keeps running if you leave the app, like the real exam.</li>
        <li>You can flag questions and jump back to them before you submit.</li>
        <li>Answers and explanations appear after you submit.</li>
      </ul>
      <div className="stack">
        <button className="primary" disabled={!size} onClick={begin}>Start exam</button>
        {lastId && <button onClick={onShowLast}>See last exam results</button>}
      </div>
    </section>
  )
}

function Running({ bank, onDone }: { bank: Question[]; onDone: (r: ExamResult) => void }) {
  const p = useProgress()
  const ex = p.activeExam!
  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank])
  const qs = ex.qids.map((id) => byId.get(id)).filter(Boolean) as Question[]
  const [now, setNow] = useState(Date.now())
  const [showGrid, setShowGrid] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const endsAt = ex.startedAt + ex.durationMin * 60000
  const remaining = endsAt - now

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  function finish() {
    const byDomain = Object.fromEntries(DOMAINS.map((d) => [d.id, { total: 0, correct: 0 }])) as ExamResult['byDomain']
    let correct = 0
    for (const q of qs) {
      const ok = ex.answers[q.id] === q.answer
      byDomain[q.domain as DomainId].total++
      if (ok) {
        byDomain[q.domain as DomainId].correct++
        correct++
      }
      if (q.id in ex.answers) recordAnswer(q.id, ok, 'exam')
    }
    const r: ExamResult = {
      id: ex.id,
      finishedAt: Date.now(),
      total: qs.length,
      correct,
      byDomain,
      minutesUsed: Math.round((Math.min(Date.now(), endsAt) - ex.startedAt) / 60000),
    }
    update((pp) => ({ ...pp, activeExam: undefined, exams: [...pp.exams, r] }))
    onDone(r)
  }

  useEffect(() => {
    if (remaining <= 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining <= 0])

  const q = qs[ex.current]
  if (!q) return <p>Some exam questions are no longer available. <button onClick={finish}>Finish exam</button></p>
  const setCur = (current: number) => update((pp) => ({ ...pp, activeExam: { ...pp.activeExam!, current } }))
  const answered = Object.keys(ex.answers).length
  const flagged = ex.flagged.includes(q.id)

  return (
    <section>
      <div className="quiz-head sticky">
        <span className={remaining < 10 * 60000 ? 'warn timer' : 'timer'} aria-live="off">{fmt(remaining)}</span>
        <span className="muted">{ex.current + 1} / {qs.length} · {answered} answered</span>
        <button className="small-btn" onClick={() => setShowGrid((s) => !s)} aria-expanded={showGrid}>All questions</button>
      </div>
      {showGrid && (
        <div className="grid" role="list">
          {qs.map((x, k) => (
            <button
              key={x.id}
              role="listitem"
              className={`cell ${x.id in ex.answers ? 'done' : ''} ${ex.flagged.includes(x.id) ? 'flag' : ''} ${k === ex.current ? 'cur' : ''}`}
              onClick={() => { setCur(k); setShowGrid(false) }}
              aria-label={`Question ${k + 1}${x.id in ex.answers ? ', answered' : ''}${ex.flagged.includes(x.id) ? ', flagged' : ''}`}
            >{k + 1}</button>
          ))}
        </div>
      )}
      <QuestionView
        q={q}
        chosen={ex.answers[q.id] ?? null}
        reveal={false}
        onChoose={(i) => update((pp) => ({ ...pp, activeExam: { ...pp.activeExam!, answers: { ...pp.activeExam!.answers, [q.id]: i } } }))}
      />
      <div className="actions row">
        <button disabled={ex.current === 0} onClick={() => setCur(ex.current - 1)}>Back</button>
        <button
          aria-pressed={flagged}
          onClick={() => update((pp) => ({ ...pp, activeExam: { ...pp.activeExam!, flagged: flagged ? pp.activeExam!.flagged.filter((f) => f !== q.id) : [...pp.activeExam!.flagged, q.id] } }))}
        >{flagged ? 'Unflag' : 'Flag'}</button>
        {ex.current + 1 < qs.length ? (
          <button className="primary" onClick={() => setCur(ex.current + 1)}>Next</button>
        ) : (
          <button className="primary" onClick={() => setConfirm(true)}>Submit</button>
        )}
      </div>
      <p className="center"><button className="link" onClick={() => setConfirm(true)}>Submit exam now</button></p>
      {confirm && (
        <div className="card confirm" role="alertdialog" aria-labelledby="cf">
          <p id="cf">Submit now? {qs.length - answered} unanswered, {ex.flagged.length} flagged.</p>
          <div className="actions row">
            <button onClick={() => setConfirm(false)}>Keep working</button>
            <button className="primary" onClick={finish}>Submit exam</button>
          </div>
        </div>
      )}
    </section>
  )
}

function Results({ r }: { r: ExamResult }) {
  const pct = Math.round((r.correct / r.total) * 100)
  return (
    <section>
      <h1>Exam results</h1>
      <p className="big-score">{r.correct} of {r.total} ({pct}%)</p>
      <p className="muted">Time used: {Math.floor(r.minutesUsed / 60)} hr {r.minutesUsed % 60} min. ATCB does not publish a fixed passing percentage, so use domain scores to plan your next week.</p>
      <table className="results">
        <thead><tr><th scope="col">Domain</th><th scope="col">Exam weight</th><th scope="col">Score</th></tr></thead>
        <tbody>
          {DOMAINS.map((d) => {
            const s = r.byDomain[d.id]
            return (
              <tr key={d.id}>
                <th scope="row">{d.short}</th>
                <td>{Math.round(d.weight * 100)}%</td>
                <td>{s.total ? `${s.correct}/${s.total} (${Math.round((s.correct / s.total) * 100)}%)` : '–'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>Missed questions are now in your review queue, with explanations.</p>
      <div className="stack">
        <Link className="button primary" to="/quiz/review">Review missed questions</Link>
        <Link className="button" to="/">Home</Link>
      </div>
    </section>
  )
}
