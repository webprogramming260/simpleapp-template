import { expect, test } from 'vitest'
import { matchRoute } from '../../src/lib/router.js'

const routes = [{ path: '/' }, { path: '/notes/new' }, { path: '/notes/:id' }]

test('matches paths and params, first match first', () => {
  expect(matchRoute(routes, '').path).toBe('/')
  expect(matchRoute(routes, '#/').path).toBe('/')
  expect(matchRoute(routes, '#/notes/new').path).toBe('/notes/new')
  expect(matchRoute(routes, '#/notes/a%20b')).toEqual({ path: '/notes/:id', params: { id: 'a b' } })
  expect(matchRoute(routes, '#/notes/%').params.id).toBe('%')
  expect(matchRoute(routes, '#/notes/1/2')).toBeNull()
})
