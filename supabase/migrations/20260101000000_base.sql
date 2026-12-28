-- What every app needs: admin grants, created/updated tracking, and account
-- deletion. Leave this file alone; add tables in new migrations.

-- Supabase lets everyone do everything to new tables and functions until a
-- policy says otherwise. Start from nothing, so each migration has to say what
-- it allows.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Grants as actor / object / predicate: who, on what, in which relationship.
-- object is '*' (everything), '<type>/*' (every note) or '<type>/<id>'.
-- Manage them with `npm run admin`; the app can't write here.
create table public.roles (
  id          bigint generated always as identity primary key,
  actor       uuid not null references auth.users (id) on delete cascade,
  object      text not null check (object ~ '^(\*|[a-z_]+/(\*|[A-Za-z0-9-]+))$'),
  predicate   text not null check (predicate in ('admin')),
  created_at  timestamptz not null default now(),
  unique (actor, object, predicate)
);

-- Does the person asking have this grant? Policies call it, and so can the app:
--   supabase.rpc('has_role', { p_predicate: 'admin', p_object: '*' })
-- Security definer, because people can't read other rows of roles.
create function public.has_role(p_predicate text, p_object text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.roles r
    where r.actor = (select auth.uid())
      and r.predicate = p_predicate
      and r.object in ('*', p_object, split_part(p_object, '/', 1) || '/*')
  );
$$;
grant execute on function public.has_role(text, text) to anon, authenticated;

alter table public.roles enable row level security;
grant select on public.roles to authenticated;
create policy "People see their own grants" on public.roles
  for select to authenticated using (actor = (select auth.uid()));

-- Put this trigger on any table with created_by, created_at and updated_at. It
-- sets them on the server, so nobody can post as someone else.
create function public.set_audit_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(auth.uid(), new.created_by);
    new.created_at := now();
  else
    -- Only deleting the account may clear it ("on delete set null").
    if new.created_by is not null then new.created_by := old.created_by; end if;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- Tables whose created_by says "on delete cascade" are emptied of the person's
-- rows too.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;
grant execute on function public.delete_my_account() to authenticated;
