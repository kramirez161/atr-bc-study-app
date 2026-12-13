import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { sendCode, verifyCode } from '../lib/auth'
import Disclaimer from '../components/Disclaimer'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submitEmail(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await sendCode(email.trim().toLowerCase())
    setBusy(false)
    if (error) setError('We could not send a code. Check the email address and try again in a minute.')
    else setStep('code')
  }

  async function submitCode(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await verifyCode(email.trim().toLowerCase(), code.trim())
    setBusy(false)
    if (error) setError('That code did not work. Codes expire after an hour; request a new one if needed.')
  }

  return (
    <main className="page narrow">
      <div className="brand">
        <img src="/favicon.svg" alt="" width={56} height={56} />
        <h1>ATR-BC PREP</h1>
        <p className="muted">Practice for the ATR-BC exam with Dr. Kelvin A. Ramirez, PhD, ATR-BC, LCAT, LPAT</p>
      </div>
      {step === 'email' ? (
        <form onSubmit={submitEmail} className="card">
          <label htmlFor="email">Email you used to enroll in the course</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="primary" disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in code'}</button>
        </form>
      ) : (
        <form onSubmit={submitCode} className="card">
          <p>We emailed <strong>{email}</strong>. Enter the code from the email, or open the sign-in link in it on this device.</p>
          <label htmlFor="code">Sign-in code</label>
          <input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" required value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="primary" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
          <button type="button" className="link" onClick={() => setStep('email')}>Use a different email</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <p className="small center"><Link to="/about">About this app</Link></p>
      <Disclaimer />
    </main>
  )
}
