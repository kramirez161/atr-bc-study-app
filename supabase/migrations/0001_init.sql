-- ATR-BC PREP database schema. Run once in Supabase > SQL Editor (or `supabase db push`).

-- Who can open the practice screens, and until when.
create table if not exists public.access_grants (
  id bigint generated always as identity primary key,
  email text not null,
  product text not null default 'Self-Study',   -- Self-Study | Cohort | Granted | Beta
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  source text not null default 'manual',        -- manual | thinkific | systeme | ...
  note text,
  created_at timestamptz not null default now()
);
create index if not exists access_grants_email_idx on public.access_grants (lower(email));

-- Admins are listed by email (Dr. Ramirez, and anyone he adds).
create table if not exists public.admins (email text primary key);

create table if not exists public.questions (
  id text primary key,
  domain text not null check (domain in ('theory','treatment','assessment','ethics','research','admin')),
  subtopic text,
  stem text not null,
  options jsonb not null,
  answer int not null,
  rationale text not null,
  difficulty int,
  source_note text,            -- internal only: reference used, never shown to learners
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.flashcards (
  id text primary key,
  domain text not null check (domain in ('theory','treatment','assessment','ethics','research','admin')),
  front text not null,
  back text not null,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

-- One progress document per learner (synced from the app).
create table if not exists public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- helper functions ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

create or replace function public.my_access()
returns table (email text, product text, starts_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = public as $$
  select g.email, g.product, g.starts_at, g.expires_at
  from access_grants g
  where lower(g.email) = lower(auth.jwt() ->> 'email')
  order by g.expires_at desc
  limit 1;
$$;

create or replace function public.has_active_access() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from access_grants
    where lower(email) = lower(auth.jwt() ->> 'email') and expires_at > now()
  ) or public.is_admin();
$$;

-- Add days to a learner's access. If they have active access, days are added to its end date;
-- otherwise a new period starts now. Used by the admin screen and the grant-access function.
create or replace function public.grant_days(p_email text, p_product text, p_days int, p_source text, p_note text)
returns public.access_grants
language plpgsql security definer set search_path = public as $$
declare
  cur access_grants;
  res access_grants;
begin
  select * into cur from access_grants
   where lower(email) = lower(p_email) and expires_at > now()
   order by expires_at desc limit 1;
  if found then
    update access_grants
       set expires_at = cur.expires_at + make_interval(days => p_days),
           product = case when p_product in ('Cohort') then p_product else cur.product end,
           note = coalesce(p_note, note)
     where id = cur.id returning * into res;
  else
    insert into access_grants (email, product, expires_at, source, note)
    values (lower(p_email), p_product, now() + make_interval(days => p_days), p_source, p_note)
    returning * into res;
  end if;
  return res;
end;
$$;
revoke execute on function public.grant_days(text, text, int, text, text) from public, anon, authenticated;

create or replace function public.admin_grant(p_email text, p_product text, p_days int, p_note text default null)
returns public.access_grants
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return public.grant_days(p_email, p_product, p_days, 'manual', p_note);
end;
$$;

-- ---------- row level security ----------
alter table public.access_grants enable row level security;
alter table public.admins enable row level security;
alter table public.questions enable row level security;
alter table public.flashcards enable row level security;
alter table public.progress enable row level security;

create policy "admins read grants" on public.access_grants for select using (public.is_admin());
create policy "admins edit grants" on public.access_grants for update using (public.is_admin());
create policy "admins read admins" on public.admins for select using (public.is_admin());

create policy "learners read published questions" on public.questions for select
  using ((published and public.has_active_access()) or public.is_admin());
create policy "admins write questions" on public.questions for all using (public.is_admin()) with check (public.is_admin());

create policy "learners read published cards" on public.flashcards for select
  using ((published and public.has_active_access()) or public.is_admin());
create policy "admins write cards" on public.flashcards for all using (public.is_admin()) with check (public.is_admin());

create policy "own progress" on public.progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Learners must never see source notes: expose questions to them without that column.
revoke select on public.questions from anon, authenticated;
grant select (id, domain, subtopic, stem, options, answer, rationale, difficulty, published, updated_at) on public.questions to authenticated;
grant insert, update, delete on public.questions to authenticated;  -- still limited to admins by RLS

-- ---------- first admin ----------
-- Replace with Dr. Ramirez's sign-in email before running:
-- insert into public.admins (email) values ('you@example.com');
