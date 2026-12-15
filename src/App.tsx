import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { hasActiveAccess, useAuth } from './lib/auth'
import { useContent } from './lib/content'
import { AppCtx } from './lib/context'
import { DEMO } from './lib/supabase'
import SignIn from './screens/SignIn'
import Locked from './screens/Locked'
import Home from './screens/Home'
import Practice from './screens/Practice'
import Quiz from './screens/Quiz'
import Exam from './screens/Exam'
import Flashcards from './screens/Flashcards'
import Admin from './screens/Admin'
import About from './screens/About'
import Settings from './screens/Settings'
import Guide from './screens/Guide'

export default function App() {
  const auth = useAuth()
  const unlocked = DEMO || hasActiveAccess(auth.access) || auth.isAdmin
  const content = useContent(!!auth.session && unlocked)

  if (!auth.ready) return <div className="center muted" role="status">Loading…</div>

  if (!DEMO && !auth.session) {
    return (
      <Routes>
        <Route path="/about" element={<About />} />
        <Route path="*" element={<SignIn />} />
      </Routes>
    )
  }

  return (
    <AppCtx.Provider value={{ auth, content }}>
      {DEMO && <div className="demo-banner">Demo mode: sample questions only, progress saved on this device.</div>}
      <main className="page">
        {!unlocked ? (
          <Routes>
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Locked />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/guide/:id" element={<Guide />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/quiz/:mode" element={<Quiz />} />
            <Route path="/exam" element={<Exam />} />
            <Route path="/cards" element={<Flashcards />} />
            <Route path="/admin" element={auth.isAdmin ? <Admin /> : <Navigate to="/" />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
      </main>
      {unlocked && (
        <nav className="tabbar" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/guide">Guide</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/cards">Cards</NavLink>
          <NavLink to="/exam">Exam</NavLink>
          <NavLink to="/settings">More</NavLink>
        </nav>
      )}
    </AppCtx.Provider>
  )
}
