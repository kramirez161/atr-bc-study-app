import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signOut } from '../lib/auth'
import { useApp } from '../lib/context'
import { getPrefs, setPrefs, type Prefs } from '../lib/prefs'
import { COURSE_URL, CONTACT_URL, DEMO } from '../lib/supabase'

export default function Settings() {
  const { auth } = useApp()
  const [p, setP] = useState<Prefs>(getPrefs())
  const save = (next: Prefs) => { setP(next); setPrefs(next) }

  return (
    <section>
      <h1>More</h1>
      {!DEMO && <p className="muted">Signed in as {auth.email}{auth.access && <> · access until {new Date(auth.access.expires_at).toLocaleDateString()}</>}</p>}
      <div className="stack">
        <a className="button" href={COURSE_URL}>Lessons (course site)</a>
        {auth.isAdmin && <Link className="button" to="/admin">Admin</Link>}
        <Link className="button" to="/about">About and disclaimer</Link>
        <a className="button" href={CONTACT_URL}>Contact Dr. Ramirez</a>
      </div>
      <h2>Reading</h2>
      <fieldset className="card">
        <legend>Text size</legend>
        <div className="seg">
          {(['normal', 'large', 'xlarge'] as const).map((s) => (
            <button key={s} aria-pressed={p.textSize === s} className={p.textSize === s ? 'on' : ''} onClick={() => save({ ...p, textSize: s })}>
              {s === 'normal' ? 'A' : s === 'large' ? 'A+' : 'A++'}
            </button>
          ))}
        </div>
        <label className="check"><input type="checkbox" checked={p.contrast} onChange={(e) => save({ ...p, contrast: e.target.checked })} /> High contrast</label>
        <label className="check"><input type="checkbox" checked={p.readableFont} onChange={(e) => save({ ...p, readableFont: e.target.checked })} /> Easy-read font and spacing</label>
      </fieldset>
      <h2>Install on your phone</h2>
      <p><strong>iPhone:</strong> open this page in Safari, tap Share, then "Add to Home Screen".<br /><strong>Android:</strong> open it in Chrome, tap the ⋮ menu, then "Install app".</p>
      {!DEMO && <button className="link" onClick={() => void signOut()}>Sign out</button>}
    </section>
  )
}
