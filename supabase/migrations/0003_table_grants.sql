-- Newer Supabase projects don't give signed-in users table access automatically.
-- Row-level security policies (0001) still decide which rows each person can touch.
grant select, insert, update, delete on public.flashcards to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select, update on public.access_grants to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.my_access(), public.is_admin(), public.has_active_access() to authenticated;
grant execute on function public.admin_grant(text, text, int, text) to authenticated;
