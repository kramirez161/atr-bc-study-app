import type { Question } from '../lib/types'
import { domainShort } from '../data/domains'

interface Props {
  q: Question
  chosen: number | null
  onChoose: (i: number) => void
  /** show correct/incorrect marking and the rationale */
  reveal: boolean
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuestionView({ q, chosen, onChoose, reveal }: Props) {
  return (
    <div className="question">
      <p className="qmeta">{domainShort(q.domain)}{q.subtopic ? ` · ${q.subtopic}` : ''}{q.sample ? ' · sample' : ''}</p>
      <p className="stem" id={`stem-${q.id}`}>{q.stem}</p>
      <div role="radiogroup" aria-labelledby={`stem-${q.id}`} className="options">
        {q.options.map((opt, i) => {
          const state = reveal ? (i === q.answer ? 'right' : i === chosen ? 'wrong' : '') : i === chosen ? 'picked' : ''
          return (
            <button
              key={i}
              role="radio"
              aria-checked={chosen === i}
              className={`option ${state}`}
              disabled={reveal}
              onClick={() => onChoose(i)}
            >
              <span className="letter">{LETTERS[i]}</span>
              <span>{opt}</span>
              {reveal && i === q.answer && <span className="sr-only"> (correct answer)</span>}
            </button>
          )
        })}
      </div>
      {reveal && (
        <div className={`rationale ${chosen === q.answer ? 'ok' : 'no'}`} role="status">
          <strong>{chosen === q.answer ? 'Correct.' : `Not quite. The answer is ${LETTERS[q.answer]}.`}</strong> {q.rationale}
        </div>
      )}
    </div>
  )
}
