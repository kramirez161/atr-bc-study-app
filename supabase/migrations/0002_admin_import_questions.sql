-- Fix: "Import failed: permission denied for table questions".
-- Learners can't select source_note, so a direct upsert (insert ... on conflict do update)
-- is refused even for admins. Admins import through this function instead.
create or replace function public.admin_import_questions(p_rows jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then
    raise exception 'Only admins can import questions';
  end if;
  insert into questions (id, domain, subtopic, stem, options, answer, rationale, difficulty, source_note, published, updated_at)
  select r.id, r.domain, r.subtopic, r.stem, r.options, r.answer, r.rationale, r.difficulty, r.source_note, coalesce(r.published, false), now()
  from jsonb_to_recordset(p_rows) as r(id text, domain text, subtopic text, stem text, options jsonb, answer int,
                                       rationale text, difficulty int, source_note text, published boolean)
  on conflict (id) do update set
    domain = excluded.domain, subtopic = excluded.subtopic, stem = excluded.stem, options = excluded.options,
    answer = excluded.answer, rationale = excluded.rationale, difficulty = excluded.difficulty,
    source_note = excluded.source_note, published = excluded.published, updated_at = now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.admin_import_questions(jsonb) from public, anon;
grant execute on function public.admin_import_questions(jsonb) to authenticated;
