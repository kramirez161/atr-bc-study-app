import { useMemo, useState } from 'react'
import { DOMAINS } from '../data/domains'
import { useApp } from '../lib/context'
import { rateCard, useProgress } from '../lib/progress'
import { shuffle } from '../lib/content'

export default function Flashcards() {
  const { content } = useApp()
  const p = useProgress()
  const [domain, setDomain] = useState('due')
  const [flipped, setFlipped] = useState(false)
  const [seed, setSeed] = useState(0)

  const deck = useMemo(() => {
    const now = Date.now()
    const base = domain === 'due' ? content.cards.filter((c) => (p.cards[c.id]?.due ?? 0) <= now) : content.cards.filter((c) => c.domain === domain)
    return shuffle(base)
    // re-deal only when the filter changes or the learner asks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, seed, content.cards])
  const [idx, setIdx] = useState(0)
  const card = deck[idx]

  function rate(knew: boolean) {
    rateCard(card.id, knew)
    setFlipped(false)
    setIdx((i) => i + 1)
  }

  return (
    <section>
      <h1>Flashcards</h1>
      <label htmlFor="deck" className="sr-only">Deck</label>
      <select id="deck" value={domain} onChange={(e) => { setDomain(e.target.value); setIdx(0); setFlipped(false) }}>
        <option value="due">Due today</option>
        {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}
      </select>
      {!card ? (
        <div className="card center">
          <p>{deck.length ? 'Deck finished. Nice work.' : 'Nothing due right now.'}</p>
          <button onClick={() => { setIdx(0); setSeed((s) => s + 1) }}>Deal again</button>
        </div>
      ) : (
        <>
          <p className="muted">{idx + 1} of {deck.length}</p>
          <button className={`flashcard ${flipped ? 'back' : ''}`} onClick={() => setFlipped((f) => !f)} aria-live="polite">
            <span className="fc-label">{flipped ? 'Answer' : 'Prompt'} · tap to flip</span>
            <span className="fc-text">{flipped ? card.back : card.front}</span>
          </button>
          {flipped && (
            <div className="actions row">
              <button onClick={() => rate(false)}>Still learning</button>
              <button className="primary" onClick={() => rate(true)}>Knew it</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
