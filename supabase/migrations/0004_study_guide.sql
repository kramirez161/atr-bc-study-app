-- Study guide pages (full HTML documents), readable only by people with active access.
create table if not exists public.guides (
  id text primary key,
  title text not null,
  html text not null,
  sort int not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.guides enable row level security;
create policy "learners read published guides" on public.guides for select
  using ((published and public.has_active_access()) or public.is_admin());
create policy "admins write guides" on public.guides for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.guides to authenticated;
