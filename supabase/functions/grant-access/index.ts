// Supabase Edge Function: called by Zapier (Thinkific "New Enrollment"), Systeme.io, or any
// course platform to give a learner app access. Platform-agnostic on purpose.
//
// POST https://<project>.supabase.co/functions/v1/grant-access
// Headers: x-grant-secret: <GRANT_SECRET>   Content-Type: application/json
// Body: { "email": "...", "product": "Self-Study" | "Cohort" | "Extension" | "Granted", "days"?: number, "source"?: "thinkific" }
//
// Secrets (Supabase > Edge Functions > Secrets): GRANT_SECRET
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'npm:@supabase/supabase-js@2'

const DEFAULT_DAYS: Record<string, number> = { 'Self-Study': 180, Cohort: 180, Granted: 180, Beta: 120, Extension: 90 }

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const secret = Deno.env.get('GRANT_SECRET')
  if (!secret || req.headers.get('x-grant-secret') !== secret) return new Response('unauthorized', { status: 401 })

  let body: { email?: string; product?: string; days?: number; source?: string; note?: string }
  try {
    body = await req.json()
  } catch {
    return new Response('invalid JSON', { status: 400 })
  }
  const email = (body.email ?? '').trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return new Response('invalid email', { status: 400 })

  // Map course/product names loosely so platform naming differences don't break access.
  const raw = (body.product ?? 'Self-Study').toLowerCase()
  const product = raw.includes('ext') ? 'Extension' : raw.includes('cohort') ? 'Cohort' : raw.includes('grant') ? 'Granted' : 'Self-Study'
  const days = Number.isFinite(body.days) && body.days! > 0 && body.days! <= 730 ? Math.round(body.days!) : DEFAULT_DAYS[product]

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data, error } = await admin.rpc('grant_days', {
    p_email: email,
    p_product: product === 'Extension' ? 'Self-Study' : product,
    p_days: days,
    p_source: body.source ?? 'webhook',
    p_note: body.note ?? (product === 'Extension' ? 'extension purchase' : null),
  })
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  return Response.json({ ok: true, email: data.email, expires_at: data.expires_at })
})
