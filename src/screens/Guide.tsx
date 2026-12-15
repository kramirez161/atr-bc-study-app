import { useParams, Link } from 'react-router-dom'
import { useApp } from '../lib/context'
import { DEMO } from '../lib/supabase'
import { useGuides } from '../lib/guide'

// In a srcdoc frame, "#section" links would resolve against the app's address and load the app inside the frame.
// This keeps them scrolling within the guide, and opens other links in a new tab.
const FRAME_HELPER = `<base target="_blank"><script>
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  var id = decodeURIComponent(a.getAttribute('href').slice(1));
  var t = id ? document.getElementById(id) : null;
  (t || document.body).scrollIntoView({ behavior: 'smooth', block: 'start' });
});
</script>`

function withHelper(html: string) {
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + FRAME_HELPER) : FRAME_HELPER + html
}

export default function Guide() {
  const { auth } = useApp()
  const { id } = useParams()
  const { guides, loading, error } = useGuides(DEMO || !!auth.session)

  if (loading) return <p className="muted" role="status">Loading the study guide…</p>
  if (!guides.length) {
    return (
      <section>
        <h1>Study guide</h1>
        <p>{error ? 'The study guide could not be loaded. Check your connection and try again.' : 'The study guide isn’t available yet.'}</p>
      </section>
    )
  }

  const guide = id ? guides.find((g) => g.id === id) : guides.length === 1 ? guides[0] : undefined
  if (!guide) {
    return (
      <section>
        <h1>Study guide</h1>
        <div className="stack">
          {guides.map((g) => (
            <Link key={g.id} className="button" to={`/guide/${g.id}`}>{g.title}</Link>
          ))}
        </div>
      </section>
    )
  }

  // The guide runs in a sandbox: its own charts and quiz work, but it can't reach the app's sign-in or data.
  return (
    <iframe
      className="guide-frame"
      title={guide.title}
      srcDoc={withHelper(guide.html)}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
    />
  )
}
