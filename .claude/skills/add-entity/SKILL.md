---
name: add-entity
description: Add something the app stores, end to end - migration with row-level security, security tests, queries, pages, and browser tests. Use for any new table, or when changing who can do what to an existing one.
---

# Add an entity

Notes is the worked example: `supabase/migrations/20260101000100_notes.sql`, `tests/db/notes.test.js`, `src/data/notes.js`, `src/pages/Note*.jsx`, `tests/e2e/notes.spec.js`. If it has been removed, follow the newest entity in the app.

Work in this order. The security comes before the page, so the page can't hide a hole.

## 1. Migration

Create `supabase/migrations/<YYYYMMDDHHMMSS>_<name>.sql`, later than every existing one.

- Limits from the spec become `not null` and `check` constraints. Give every text column a maximum length. Links need `check (url ~ '^https?://')`.
- `created_by uuid not null references auth.users (id) on delete cascade` when the row should go with the account. When it should stay: leave out `not null` and use `on delete set null`. Test account deletion either way. Never grant people insert or update on `created_by`.
- Attach the `set_audit_fields` trigger when the table has `created_by`, `created_at` and `updated_at`.
- "One per person per thing" is a primary key or unique constraint, not a check in JavaScript.
- Index foreign keys and the columns you sort by.
- `enable row level security`. Then grant only the operations and **columns** people may write, and add one policy per operation.
- Wrap `(select auth.uid())` in policies so Postgres runs it once per query.
- Tables hold no email addresses. They are private.

Use a SQL function (`supabase.rpc`) when several changes must happen together. Prefer `security invoker`. A `security definer` function skips the policies, so it must check `auth.uid()` itself, set `search_path = ''`, be granted only to the roles that need it, and be listed in `tests/db/guardrails.test.js` with the reason.

For counts and totals everyone can see over rows they can't, keep a totals table updated by a trigger. Never open the private rows.

## 2. Security tests

Create `tests/db/<name>.test.js`. Go through the entity's row in the spec's permission table: every cell, for someone signed out, the owner, another person and an admin. Cover posting as someone else, bad values, and account deletion.

A denied update or delete often returns no rows instead of an error. Check that the data didn't change.

Then prove the tests work: loosen one policy (`using (true)`), see a test fail, and put it back.

## 3. Queries

Create `src/data/<name>.js`. List the columns, alias them to camelCase, and put a `limit` on every list. Treat an empty result from an update or delete as "not allowed".

## 4. Pages

Add pages in `src/pages/` and their routes in `src/App.jsx`, using `ui.jsx` and `useLoad`. Handle loading, empty, error and "doesn't exist". Ask for confirmation before deleting.

## 5. Browser tests

Create `tests/e2e/<name>.spec.js`: one test per acceptance criterion, with the criterion's number in the test name. Find things by role and label, the way a person does. If the fake Supabase lacks something, extend `tests/e2e/fakeSupabase.js`.

Run `npm run check`.
