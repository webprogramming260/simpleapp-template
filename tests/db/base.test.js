import { afterAll, beforeAll, expect, test } from 'vitest'
import { createTestDb, denied } from './testDb.js'

let db, ana, ben
beforeAll(async () => {
  db = await createTestDb()
  ana = await db.addUser('ana@example.com')
  ben = await db.addUser('ben@example.com')
})
afterAll(() => db.close())

const hasRole = async (who, object) => (await db.as(who, "select has_role('admin', $1) as ok", [object]))[0].ok

test('grants match everything, a type, or one object', async () => {
  expect(await hasRole(ana, 'note/1')).toBe(false)
  await db.makeAdmin(ana, 'note/*')
  expect(await hasRole(ana, 'note/1')).toBe(true)
  expect(await hasRole(ana, 'other/1')).toBe(false)
  expect(await hasRole(ana, '*')).toBe(false)
  await db.makeAdmin(ana, '*')
  expect(await hasRole(ana, 'other/1')).toBe(true)
  expect(await hasRole(ben, 'note/1')).toBe(false)
  expect(await hasRole(null, 'note/1')).toBe(false)
})

test('nobody can make themselves an admin or see other grants', async () => {
  await expect(db.as(ben, "insert into roles (actor, object, predicate) values ($1, '*', 'admin')", [ben])).rejects.toThrow(denied)
  await expect(db.as(null, 'select * from roles')).rejects.toThrow(denied)
  expect(await db.as(ben, 'select * from roles')).toEqual([])
})

test('people delete only their own account', async () => {
  await expect(db.as(null, 'select delete_my_account()')).rejects.toThrow(denied)
  await db.as(ben, 'select delete_my_account()')
  expect((await db.owner('select id from auth.users')).map((user) => user.id)).toEqual([ana])
})

test('rows that outlive an account lose their owner', async () => {
  await db.owner('create table kept (id int, created_by uuid references auth.users (id) on delete set null, created_at timestamptz, updated_at timestamptz)')
  await db.owner('create trigger kept_audit before insert or update on kept for each row execute function set_audit_fields()')
  const cam = await db.addUser('cam@example.com')
  await db.owner('insert into kept (id, created_by) values (1, $1)', [cam])
  await db.as(cam, 'select delete_my_account()')
  expect(await db.owner('select id, created_by from kept')).toEqual([{ id: 1, created_by: null }])
})
