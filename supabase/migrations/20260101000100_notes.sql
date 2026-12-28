-- Notes: the template's example entity. Everyone reads, signed-in people add,
-- owners change their own, admins can remove any.

create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (length(trim(title)) between 1 and 120),
  body        text not null default '' check (length(body) <= 5000),
  created_by  uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index notes_created_at_idx on public.notes (created_at desc);
create index notes_created_by_idx on public.notes (created_by);

create trigger notes_audit before insert or update on public.notes
  for each row execute function public.set_audit_fields();

-- Two locks: a grant opens an operation (and which columns), then a policy
-- picks the rows. Both must allow a request.
alter table public.notes enable row level security;
grant select on public.notes to anon, authenticated;
grant insert (title, body), update (title, body), delete on public.notes to authenticated;

create policy "Anyone reads notes" on public.notes
  for select to anon, authenticated using (true);
create policy "Signed-in people add their own notes" on public.notes
  for insert to authenticated with check (created_by = (select auth.uid()));
create policy "Owners change their notes" on public.notes
  for update to authenticated
  using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "Owners and admins delete notes" on public.notes
  for delete to authenticated
  using (created_by = (select auth.uid()) or public.has_role('admin', 'note/' || id));
