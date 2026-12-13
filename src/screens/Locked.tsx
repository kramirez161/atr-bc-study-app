import { useApp } from '../lib/context'
import { signOut } from '../lib/auth'
import { CONTACT_URL, COURSE_URL } from '../lib/supabase'

export default function Locked() {
  const { auth } = useApp()
  const expired = !!auth.access
  return (
    <section className="narrow">
      <h1>{expired ? 'Your access has ended' : 'No active access found'}</h1>
      {expired ? (
        <p>Your study access ended on {new Date(auth.access!.expires_at).toLocaleDateString()}. You can add 3 more months, and your progress is saved.</p>
      ) : (
        <p>
          We could not find an active ATR-BC Prep enrollment for <strong>{auth.email}</strong>. Sign in with the same email you used to
          enroll. If you just enrolled, give it a few minutes and try again.
        </p>
      )}
      {auth.offline && <p className="muted">You appear to be offline. Connect to the internet to check your access.</p>}
      <div className="stack">
        <a className="button primary" href={COURSE_URL}>{expired ? 'Extend access' : 'Go to the course'}</a>
        <button onClick={auth.refresh}>Check again</button>
        <a className="button" href={CONTACT_URL}>Contact Dr. Ramirez</a>
        <button className="link" onClick={() => void signOut()}>Sign out</button>
      </div>
    </section>
  )
}
