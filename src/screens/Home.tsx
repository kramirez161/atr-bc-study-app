import { Link } from 'react-router-dom'
import { DOMAINS } from '../data/domains'
import { daysLeft } from '../lib/auth'
import { useApp } from '../lib/context'
import { streak, useProgress } from '../lib/progress'
import { domainStats, readiness } from '../lib/select'
import { COURSE_URL, DEMO } from '../lib/supabase'

export default function Home() {
  const { auth, content } = useApp()
  const p = useProgress()
  const stats = domainStats(content.questions, p)
  const ready = readiness(stats)
  const left = daysLeft(auth.access)
  const reviewCount = Object.keys(p.review).filter((id) => content.questions.some((q) => q.id === id)).length
  const cardsDue = content.cards.filter((c) => (p.cards[c.id]?.due ?? 0) <= Date.now()).length
  const weakest = [...stats].filter((s) => s.recent !== null).sort((a, b) => (a.recent ?? 0) - (b.recent ?? 0))[0]
  const lastExam = p.exams.at(-1)

  return (
    <section>
      <header className="home-head">
        <h1>ATR-BC PREP</h1>
        {!DEMO && auth.access && (
          <p className={left <= 14 ? 'warn' : 'muted'}>
            {left} day{left === 1 ? '' : 's'} of access left
            {left <= 14 && <> · <a href={COURSE_URL}>Extend 3 months</a></>}
          </p>
        )}
      </header>

      {content.loading && <p className="muted" role="status">Loading questions…</p>}

      <div className="tiles">
        <div className="tile"><span className="big">{ready === null ? '–' : `${ready}%`}</span><span>Readiness</span></div>
        <div className="tile"><span className="big">{streak(p)}</span><span>Day streak</span></div>
        <div className="tile"><span className="big">{p.attempts.length}</span><span>Answered</span></div>
      </div>

      <h2>Next up</h2>
      <div className="stack">
        {!p.diagnosticDone ? (
          <Link className="button primary" to="/quiz/diagnostic">Take the 30-question diagnostic</Link>
        ) : weakest ? (
          <Link className="button primary" to={`/quiz/practice?d=${weakest.id}&n=10`}>
            Practice your weakest area: {DOMAINS.find((d) => d.id === weakest.id)!.short}
          </Link>
        ) : (
          <Link className="button primary" to="/practice">Start a practice set</Link>
        )}
        {reviewCount > 0 && <Link className="button" to="/quiz/review">Review {reviewCount} missed question{reviewCount === 1 ? '' : 's'}</Link>}
        {cardsDue > 0 && <Link className="button" to="/cards">{cardsDue} flashcard{cardsDue === 1 ? '' : 's'} due</Link>}
        <Link className="button" to="/guide">Read the illustrated study guide</Link>
        <a className="button" href={COURSE_URL}>Lessons (course site)</a>
      </div>

      <h2>By exam domain</h2>
      <ul className="domains">
        {DOMAINS.map((d) => {
          const s = stats.find((x) => x.id === d.id)!
          const pct = s.recent === null ? null : Math.round(s.recent * 100)
          return (
            <li key={d.id}>
              <Link to={`/quiz/practice?d=${d.id}&n=10`}>
                <span className="dname">{d.name}</span>
                <span className="dweight">{Math.round(d.weight * 100)}% of exam</span>
                <span className="bar" role="img" aria-label={pct === null ? 'Not enough answers yet' : `${pct}% correct recently`}>
                  <span style={{ width: `${pct ?? 0}%` }} className={pct !== null && pct < 60 ? 'low' : ''} />
                </span>
                <span className="dpct">{pct === null ? `${s.answered} answered` : `${pct}%`}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      {lastExam && (
        <p className="muted">
          Last practice exam: {Math.round((lastExam.correct / lastExam.total) * 100)}% ({lastExam.correct} of {lastExam.total}) on{' '}
          {new Date(lastExam.finishedAt).toLocaleDateString()}
        </p>
      )}
    </section>
  )
}
