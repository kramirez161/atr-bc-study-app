import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DOMAINS } from '../data/domains'
import { useApp } from '../lib/context'
import { useProgress } from '../lib/progress'

export default function Practice() {
  const { content } = useApp()
  const p = useProgress()
  const nav = useNavigate()
  const [domain, setDomain] = useState<string>('all')
  const [n, setN] = useState(10)
  const counts = Object.fromEntries(DOMAINS.map((d) => [d.id, content.questions.filter((q) => q.domain === d.id).length]))
  const reviewCount = Object.keys(p.review).length

  return (
    <section>
      <h1>Practice</h1>
      <fieldset className="card">
        <legend>Area</legend>
        <label className="radio">
          <input type="radio" name="d" checked={domain === 'all'} onChange={() => setDomain('all')} /> All domains, weighted like the exam
        </label>
        {DOMAINS.map((d) => (
          <label className="radio" key={d.id}>
            <input type="radio" name="d" checked={domain === d.id} onChange={() => setDomain(d.id)} disabled={!counts[d.id]} />
            {d.name} <span className="muted">({counts[d.id]})</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="card">
        <legend>Questions</legend>
        <div className="seg">
          {[10, 20, 40].map((k) => (
            <button key={k} className={n === k ? 'on' : ''} aria-pressed={n === k} onClick={() => setN(k)}>{k}</button>
          ))}
        </div>
      </fieldset>
      <div className="stack">
        <button className="primary" onClick={() => nav(`/quiz/practice?d=${domain}&n=${n}`)}>Start</button>
        <button onClick={() => nav('/quiz/diagnostic')}>Diagnostic quiz (30)</button>
        <button disabled={!reviewCount} onClick={() => nav('/quiz/review')}>Review missed ({reviewCount})</button>
      </div>
    </section>
  )
}
