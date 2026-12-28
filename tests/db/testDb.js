import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

// Runs the real migrations in an in-memory Postgres, so the tests check the
// same grants and policies that protect the hosted database. No Docker needed.

const migrationsDir = new URL('../../supabase/migrations/', import.meta.url)

// The parts of a Supabase project that migrations rely on, including its
// permissive defaults, so a migration that forgets to lock a table fails here.
const supabaseStub = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`

// const db = await createTestDb()
// const ana = await db.addUser('ana@example.com')          → her id
// await db.as(ana, 'insert into notes ...', [params])      → rows, as Ana
// await db.as(null, 'select * from notes')                 → rows, signed out
// await db.owner('select ...')                             → rows, skipping security
export async function createTestDb() {
  const pg = new PGlite()
  await pg.exec(supabaseStub)
  for (const file of readdirSync(migrationsDir).filter((name) => name.endsWith('.sql')).sort()) {
    try {
      await pg.exec(readFileSync(new URL(file, migrationsDir), 'utf8'))
    } catch (error) {
      throw new Error(`Migration ${file} failed: ${error.message}`, { cause: error })
    }
  }

  const owner = async (sql, params) => (await pg.query(sql, params)).rows
  return {
    owner,
    async as(userId, sql, params) {
      return pg.transaction(async (tx) => {
        const claims = userId ? JSON.stringify({ sub: userId, role: 'authenticated' }) : ''
        await tx.query("select set_config('request.jwt.claims', $1, true)", [claims])
        await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`)
        return (await tx.query(sql, params)).rows
      })
    },
    async addUser(email) {
      return (await owner('insert into auth.users (email) values ($1) returning id', [email]))[0].id
    },
    async makeAdmin(userId, object = '*') {
      await owner("insert into public.roles (actor, object, predicate) values ($1, $2, 'admin')", [userId, object])
    },
    close: () => pg.close(),
  }
}

// What Postgres says when a grant or policy refuses:
//   await expect(db.as(null, 'delete from notes')).rejects.toThrow(denied)
export const denied = /permission denied|violates row-level security/
