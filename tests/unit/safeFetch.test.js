import { expect, test, vi } from 'vitest'
import { safeFetch } from '../../supabase/functions/_shared/safeFetch.js'

const publicDns = async () => ['93.184.215.14']
const options = (fetch, more) => ({ fetch, resolve: publicDns, ...more })

test('returns the text and final address, following redirects', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: '/feed.xml' } }))
    .mockResolvedValueOnce(new Response('<rss/>'))
  expect(await safeFetch('https://example.com/', options(fetch))).toEqual({ url: 'https://example.com/feed.xml', text: '<rss/>' })
})

test.each([
  'http://127.0.0.1/', 'http://2130706433/', 'http://169.254.169.254/', 'http://10.1.2.3/', 'http://192.168.0.1/',
  'http://172.20.0.1/', 'http://[::1]/', 'http://[::ffff:127.0.0.1]/', 'http://[fd00::1]/', 'http://[2002:7f00:1::]/',
  'file:///etc/passwd', 'https://example.com:8080/', 'https://user:pw@example.com/', 'nonsense',
])('refuses %s without fetching', async (address) => {
  const fetch = vi.fn()
  await expect(safeFetch(address, options(fetch))).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
})

test('refuses names and redirects that lead somewhere private', async () => {
  const fetch = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/' } }))
  await expect(safeFetch('https://inside.example/', { fetch, resolve: async () => ['10.0.0.5'] })).rejects.toThrow('not public')
  expect(fetch).not.toHaveBeenCalled()
  await expect(safeFetch('https://example.com/', options(fetch))).rejects.toThrow('not public')
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('stops on errors, endless redirects and large replies', async () => {
  await expect(safeFetch('https://example.com/', options(async () => new Response('', { status: 404 })))).rejects.toThrow('404')
  await expect(safeFetch('https://example.com/', options(async () => new Response(null, { status: 302, headers: { location: '/' } })))).rejects.toThrow('too many')
  await expect(safeFetch('https://example.com/', options(async () => new Response('x'.repeat(50)), { maxBytes: 10 }))).rejects.toThrow('too large')
})
