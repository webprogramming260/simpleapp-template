import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import { createTestDb, denied } from './testDb.js'

// The pattern for every entity: each operation, tried by someone signed out,
// the owner, another person, and an admin.

let db, ana, ben, admin, noteId
beforeAll(async () => {
  db = await createTestDb()
  ana = await db.addUser('ana@example.com')
  ben = await db.addUser('ben@example.com')
  admin = await db.addUser('admin@example.com')
  await db.makeAdmin(admin)
})
afterAll(() => db.close())

beforeEach(async () => {
  await db.owner('delete from notes')
  noteId = (await db.as(ana, "insert into notes (title) values ('Hello') returning id"))[0].id
})

const titles = async () => (await db.owner('select title from notes')).map((note) => note.title)

test('anyone reads notes', async () => {
  expect(await db.as(null, 'select title from notes')).toEqual([{ title: 'Hello' }])
  expect(await db.as(ben, 'select title from notes')).toEqual([{ title: 'Hello' }])
})

test('only signed-in people add notes, and only as themselves', async () => {
  await expect(db.as(null, "insert into notes (title) values ('x')")).rejects.toThrow(denied)
  await expect(db.as(ben, "insert into notes (title, created_by) values ('x', $1)", [ana])).rejects.toThrow(denied)
  expect(await db.as(ben, "insert into notes (title) values ('x') returning created_by")).toEqual([{ created_by: ben }])
})

test('only the owner changes a note', async () => {
  const change = 'update notes set title = $1 where id = $2 returning id'
  await expect(db.as(null, change, ['x', noteId])).rejects.toThrow(denied)
  expect(await db.as(ben, change, ['x', noteId])).toEqual([])
  expect(await db.as(admin, change, ['x', noteId])).toEqual([])
  expect(await titles()).toEqual(['Hello'])
  expect(await db.as(ana, change, ['Changed', noteId])).toHaveLength(1)
  expect(await titles()).toEqual(['Changed'])
  await expect(db.as(ana, 'update notes set created_by = $1 where id = $2', [ben, noteId])).rejects.toThrow(denied)
})

test('the owner and admins delete a note', async () => {
  const remove = 'delete from notes where id = $1 returning id'
  await expect(db.as(null, remove, [noteId])).rejects.toThrow(denied)
  expect(await db.as(ben, remove, [noteId])).toEqual([])
  expect(await db.as(admin, remove, [noteId])).toHaveLength(1)
  const [mine] = await db.as(ana, "insert into notes (title) values ('Mine') returning id")
  expect(await db.as(ana, remove, [mine.id])).toHaveLength(1)
})

test('bad values are refused', async () => {
  await expect(db.as(ana, "insert into notes (title) values ('   ')")).rejects.toThrow(/check constraint/)
  await expect(db.as(ana, 'insert into notes (title) values ($1)', ['x'.repeat(121)])).rejects.toThrow(/check constraint/)
})

test('deleting an account deletes its notes', async () => {
  const cam = await db.addUser('cam@example.com')
  await db.as(cam, "insert into notes (title) values ('Bye')")
  await db.as(cam, 'select delete_my_account()')
  expect(await titles()).toEqual(['Hello'])
})
