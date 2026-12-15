import { useEffect, useState, type FormEvent } from 'react'
import { DOMAINS } from '../data/domains'
import { parseCsv } from '../lib/csv'
import { prepareGuideHtml } from '../lib/guide'
import { supabase } from '../lib/supabase'
import type { DomainId } from '../lib/types'

interface Grant { id: number; email: string; product: string; starts_at: string; expires_at: string; source: string; note: string | null }

const DOMAIN_IDS = DOMAINS.map((d) => d.id) as string[]
const LETTER = { a: 0, b: 1, c: 2, d: 3 } as Record<string, number>

export default function Admin() {
  const [grants, setGrants] = useState<Grant[]>([])
  const [filter, setFilter] = useState('')
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({ email: '', product: 'Granted', days: 180, note: '' })
  const [counts, setCounts] = useState({ q: 0, qPub: 0, c: 0 })

  async function load() {
    if (!supabase) return
    const { data } = await supabase.from('access_grants').select('*').order('expires_at', { ascending: false }).limit(500)
    setGrants((data as Grant[]) ?? [])
    const [q, qp, c] = await Promise.all([
      supabase.from('questions').select('id', { count: 'exact', head: true }),
      supabase.from('questions').select('id', { count: 'exact', head: true }).eq('published', true),
      supabase.from('flashcards').select('id', { count: 'exact', head: true }),
    ])
    setCounts({ q: q.count ?? 0, qPub: qp.count ?? 0, c: c.count ?? 0 })
  }
  useEffect(() => { void load() }, [])

  async function grant(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    const { error } = await supabase.rpc('admin_grant', { p_email: form.email.trim().toLowerCase(), p_product: form.product, p_days: form.days, p_note: form.note || null })
    setMsg(error ? `Could not save: ${error.message}` : `Access saved for ${form.email}.`)
    if (!error) setForm({ ...form, email: '', note: '' })
    void load()
  }

  async function extend(g: Grant, days: number) {
    if (!supabase) return
    const { error } = await supabase.rpc('admin_grant', { p_email: g.email, p_product: g.product, p_days: days, p_note: `extended ${days} days` })
    setMsg(error ? error.message : `${g.email}: ${days > 0 ? 'extended' : 'updated'}.`)
    void load()
  }

  async function endNow(g: Grant) {
    if (!supabase) return
    const { error } = await supabase.from('access_grants').update({ expires_at: new Date().toISOString(), note: 'ended by admin' }).eq('id', g.id)
    setMsg(error ? error.message : `${g.email}: access ended.`)
    void load()
  }

  async function importGuide(file: File) {
    if (!supabase) return
    const { title, html } = prepareGuideHtml(await file.text())
    const id = file.name.replace(/\.html?$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guide'
    const { error } = await supabase.from('guides').upsert({ id, title, html, published: true, updated_at: new Date().toISOString() })
    setMsg(error ? `Guide upload failed: ${error.message}` : `Study guide "${title}" is live in the Guide tab.`)
    if (!error) window.dispatchEvent(new Event('content-changed'))
  }

  async function importFile(kind: 'questions' | 'flashcards', file: File) {
    if (!supabase) return
    const rows = parseCsv(await file.text())
    const bad: string[] = []
    const out = rows.map((r, i) => {
      const line = i + 2
      if (!DOMAIN_IDS.includes(r.domain)) bad.push(`row ${line}: domain must be one of ${DOMAIN_IDS.join(', ')}`)
      const published = /^(y|yes|true|1)$/i.test(r.published ?? '')
      if (kind === 'flashcards') {
        if (!r.id || !r.front || !r.back) bad.push(`row ${line}: id, front and back are required`)
        return { id: r.id, domain: r.domain as DomainId, front: r.front, back: r.back, published }
      }
      const options = [r.option_a, r.option_b, r.option_c, r.option_d].filter(Boolean)
      const answer = LETTER[(r.answer ?? '').toLowerCase()]
      if (!r.id || !r.stem || options.length < 2 || answer === undefined || answer >= options.length || !r.rationale)
        bad.push(`row ${line}: needs id, stem, options, answer (A-D) and rationale`)
      return {
        id: r.id, domain: r.domain as DomainId, subtopic: r.subtopic || null, stem: r.stem, options, answer,
        rationale: r.rationale, difficulty: Number(r.difficulty) || null, source_note: r.source_note || null, published,
      }
    })
    if (bad.length) { setMsg(`Nothing imported. Fix these first:\n${bad.slice(0, 10).join('\n')}`); return }
    const { error } = kind === 'questions'
      ? await supabase.rpc('admin_import_questions', { p_rows: out })
      : await supabase.from(kind).upsert(out)
    setMsg(error ? `Import failed: ${error.message}` : `Imported ${out.length} ${kind} (${out.filter((x) => x.published).length} published).`)
    if (!error) window.dispatchEvent(new Event('content-changed'))
    void load()
  }

  const now = Date.now()
  const shown = grants.filter((g) => g.email.includes(filter.toLowerCase()))

  return (
    <section>
      <h1>Admin</h1>
      {msg && <pre className="notice" role="status">{msg}</pre>}

      <h2>Give or extend access</h2>
      <form className="card" onSubmit={grant}>
        <label htmlFor="ge">Email</label>
        <input id="ge" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label htmlFor="gp">Product</label>
        <select id="gp" value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })}>
          <option>Granted</option><option>Self-Study</option><option>Cohort</option><option>Beta</option>
        </select>
        <label htmlFor="gd">Days to add</label>
        <input id="gd" type="number" min={1} max={730} value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} />
        <label htmlFor="gn">Note (optional)</label>
        <input id="gn" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <button className="primary">Save access</button>
        <p className="small muted">If the person already has active access, the days are added to their current end date.</p>
      </form>

      <h2>Learners ({grants.filter((g) => new Date(g.expires_at).getTime() > now).length} active)</h2>
      <label htmlFor="gf" className="sr-only">Search by email</label>
      <input id="gf" placeholder="Search by email" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="table-wrap">
        <table className="results">
          <thead><tr><th scope="col">Email</th><th scope="col">Product</th><th scope="col">Ends</th><th scope="col">Actions</th></tr></thead>
          <tbody>
            {shown.map((g) => {
              const active = new Date(g.expires_at).getTime() > now
              return (
                <tr key={g.id} className={active ? '' : 'muted'}>
                  <td>{g.email}<br /><span className="small muted">{g.source}{g.note ? ` · ${g.note}` : ''}</span></td>
                  <td>{g.product}</td>
                  <td>{new Date(g.expires_at).toLocaleDateString()}</td>
                  <td className="nowrap">
                    <button className="small-btn" onClick={() => void extend(g, 90)}>+90 days</button>{' '}
                    {active && <button className="small-btn" onClick={() => void endNow(g)}>End now</button>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h2>Question bank</h2>
      <p>{counts.q} questions ({counts.qPub} published) · {counts.c} flashcards</p>
      <p className="small muted">Upload a CSV saved from the templates in the docs folder. Rows with the same id replace the old version. Only rows marked published = yes appear to learners.</p>
      <label className="button">Upload questions CSV
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files?.[0] && void importFile('questions', e.target.files[0])} />
      </label>
      <label className="button">Upload flashcards CSV
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files?.[0] && void importFile('flashcards', e.target.files[0])} />
      </label>

      <h2>Study guide</h2>
      <p className="small muted">Upload the illustrated study guide as an .html file. Uploading again with the same file name replaces it. Only people with active access can open it.</p>
      <label className="button">Upload study guide (.html)
        <input type="file" accept=".html,.htm,text/html" className="sr-only" onChange={(e) => e.target.files?.[0] && void importGuide(e.target.files[0])} />
      </label>
    </section>
  )
}
