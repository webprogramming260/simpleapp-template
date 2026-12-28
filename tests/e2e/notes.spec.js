import { expect, test } from '@playwright/test'
import { ana, ben, fakeSupabase, signIn } from './fakeSupabase.js'

const note = (more) => ({ id: 'note-1', title: 'Hello', body: 'First note', created_by: ana.id, created_at: '2026-01-01T00:00:00Z', ...more })

test('a visitor reads notes, and is asked to sign in to add one', async ({ page }) => {
  await fakeSupabase(page, { tables: { notes: [note()] } })
  await page.goto('/')
  await page.getByRole('link', { name: 'Hello' }).click()
  await expect(page.getByText('First note')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Edit' })).toBeHidden()
  await page.goto('/#/notes/new')
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
})

test('someone adds, edits and deletes their note', async ({ page }) => {
  const backend = await fakeSupabase(page, { tables: { notes: [] } })
  await signIn(page, ana)
  await page.goto('/#/notes/new')
  await page.getByLabel('Title').fill('Groceries')
  await page.getByLabel('Note', { exact: true }).fill('Milk')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Groceries' })).toBeVisible()

  await page.getByRole('link', { name: 'Edit' }).click()
  await page.getByLabel('Title').fill('Shopping')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Shopping' })).toBeVisible()

  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('button', { name: 'Delete for good' }).click()
  await expect(page.getByText('No notes yet')).toBeVisible()
  expect(backend.tables.notes).toEqual([])
})

test('other people see no edit or delete', async ({ page }) => {
  await fakeSupabase(page, { tables: { notes: [note()] } })
  await signIn(page, ben)
  await page.goto('/#/notes/note-1')
  await expect(page.getByText('First note')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Delete' })).toBeHidden()
})

test('an admin can delete a note that is not theirs', async ({ page }) => {
  await fakeSupabase(page, { tables: { notes: [note()] }, admins: [ben.id] })
  await signIn(page, ben)
  await page.goto('/#/notes/note-1')
  await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Edit' })).toBeHidden()
})

test('a failed load can be retried, and HTML in a note stays text', async ({ page }) => {
  const backend = await fakeSupabase(page, { tables: { notes: [note({ title: '<b>Bold</b>' })] } })
  backend.failing = true
  await page.goto('/')
  await expect(page.getByRole('alert')).toBeVisible()
  backend.failing = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('link', { name: '<b>Bold</b>' })).toBeVisible()
})
