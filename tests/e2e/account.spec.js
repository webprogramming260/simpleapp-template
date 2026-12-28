import { expect, test } from '@playwright/test'
import { ana, fakeSupabase, signIn } from './fakeSupabase.js'

test('someone creates an account, signs out, and signs back in', async ({ page }) => {
  await fakeSupabase(page, { tables: { notes: [] } })
  await page.goto('/#/account')
  await page.getByRole('button', { name: 'I need an account' }).click()
  await page.getByLabel('Email').fill('new@example.com')
  await page.getByLabel('Password').fill('long-enough')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Signed in as new@example.com')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await signIn(page, { email: 'new@example.com', password: 'long-enough' })
  await page.reload()
  await expect(page.getByText('Signed in as new@example.com')).toBeVisible()
})

test('a wrong password shows an error', async ({ page }) => {
  await fakeSupabase(page)
  await page.goto('/#/account')
  await page.getByLabel('Email').fill(ana.email)
  await page.getByLabel('Password').fill('wrong')
  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('Invalid login credentials')
})

test('someone deletes their account after confirming', async ({ page }) => {
  const backend = await fakeSupabase(page)
  await signIn(page, ana)
  await page.getByRole('button', { name: 'Delete my account' }).click()
  await page.getByRole('button', { name: 'Delete everything' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  expect(backend.users.map((user) => user.email)).not.toContain(ana.email)
})
