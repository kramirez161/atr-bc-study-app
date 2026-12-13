# ATR-BC PREP

Installable study app (PWA) for the ATR-BC Exam Prep course by Dr. Kelvin A. Ramirez, PhD, ATR-BC, LCAT, LPAT.
Learners sign in with the email they used to enroll; access ends with their course access.

**Live address (planned):** https://study.drkramirez.com · **Course:** https://prep.drkramirez.com

## What's in it
- Email one-time-code sign-in (no passwords) and an access list with end dates
- Diagnostic quiz (30), domain practice with rationales, review queue for missed items
- Flashcards with spaced repetition
- Timed practice exam (175 questions, 3 hr 30 min; shorter while the bank grows), flag and navigator, domain results
- Readiness by domain weighted like the exam; study streak; days of access left
- Works offline after install; progress syncs when back online
- Text size, high contrast and easy-read font settings
- Admin screen: grant, extend or end access; upload questions and flashcards from CSV

## Run locally
```
npm install
npm run dev          # demo mode with sample questions when no .env.local exists
```
Copy `.env.example` to `.env.local` and fill in the Supabase URL and anon/publishable key to use the real backend.

## Set up the backend (once)
1. Create a Supabase project. In **SQL Editor**, run `supabase/migrations/0001_init.sql`.
2. Add Dr. Ramirez as admin: `insert into public.admins (email) values ('<his sign-in email>');`
3. **Authentication > Email templates > Magic link**: make the email show the code, e.g. `Your ATR-BC PREP code is {{ .Token }}`.
4. **Authentication > SMTP**: connect a sender (e.g. Resend) using an address on drkramirez.com. The built-in sender is rate limited.
5. **Authentication > URL configuration**: site URL `https://study.drkramirez.com`.
6. Deploy the webhook: `supabase functions deploy grant-access --no-verify-jwt` and set the secret `GRANT_SECRET` to a long random string.

## Host it (Cloudflare Pages)
- Connect this repository. Build command `npm run build`, output folder `dist`.
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_COURSE_URL`, `VITE_CONTACT_URL`.
- Custom domain `study.drkramirez.com` (the webmaster adds the CNAME record Cloudflare shows).

## Connect course purchases
Any platform can grant access by calling the webhook:
```
POST https://<project>.supabase.co/functions/v1/grant-access
x-grant-secret: <GRANT_SECRET>
{"email":"learner@example.com","product":"Self-Study","source":"thinkific"}
```
Products: `Self-Study` and `Cohort` (180 days), `Extension` (+90 days), `Granted` (180 days). Days are added to any active access.
For Thinkific Start: Zapier trigger **Thinkific > New Enrollment** → **Webhooks by Zapier > POST** to the address above.

## Content rules
All questions and flashcards are original and written to ATCB's published content outline. Never add items recalled from any ATCB examination
or copied from published guides. See `docs/question-writing-guide.md` and the CSV templates in `docs/`.
The sample items in `src/data/samples.ts` are placeholders for testing only.
