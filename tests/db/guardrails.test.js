import { afterAll, beforeAll, expect, test } from 'vitest'
import { createTestDb } from './testDb.js'

// Rules for every table and function, including ones added later. If one fails,
// fix the migration. Extend an allowlist only when the spec calls for it, and
// say why next to the entry.

// Tables that people who aren't signed in may write to.
const anonymousWrites = []
// Functions that skip row-level security, and who may call them.
const securityDefiner = {
  has_role: ['anon', 'authenticated'], // answers only about the person asking
  delete_my_account: ['authenticated'], // deletes only the person asking
}

let db
beforeAll(async () => { db = await createTestDb() })
afterAll(() => db.close())

const names = (rows) => rows.map((row) => row.name)
const publicTables = "from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')"

test('every table has row-level security on', async () => {
  expect(names(await db.owner(`select c.relname as name ${publicTables} and not c.relrowsecurity`))).toEqual([])
})

test('nobody can truncate: it ignores row-level security', async () => {
  expect(names(await db.owner(`select c.relname as name ${publicTables}
    and (has_table_privilege('anon', c.oid, 'truncate') or has_table_privilege('authenticated', c.oid, 'truncate'))`))).toEqual([])
})

test('signed-out visitors cannot write', async () => {
  const writable = names(await db.owner(`select c.relname as name ${publicTables}
    and (has_any_column_privilege('anon', c.oid, 'insert, update') or has_table_privilege('anon', c.oid, 'delete'))`))
  expect(writable.filter((name) => !anonymousWrites.includes(name))).toEqual([])
})

test('views follow the row-level security of the person asking', async () => {
  expect(names(await db.owner(`select relname as name from pg_class
    where relnamespace = 'public'::regnamespace
      and (relkind = 'm' or (relkind = 'v' and not coalesce(reloptions && array['security_invoker=true', 'security_invoker=on'], false)))`))).toEqual([])
})

test('functions that skip row-level security are listed here and pin search_path', async () => {
  const rows = await db.owner(`
    select p.proname as name,
      exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%') as pinned,
      has_function_privilege('anon', p.oid, 'execute') as anon,
      has_function_privilege('authenticated', p.oid, 'execute') as authenticated
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef`)
  for (const row of rows) {
    const callers = ['anon', 'authenticated'].filter((role) => row[role])
    expect.soft(callers, `who can call ${row.name}`).toEqual(securityDefiner[row.name] ?? [])
    expect.soft(row.pinned, `${row.name} sets search_path`).toBe(true)
  }
})
