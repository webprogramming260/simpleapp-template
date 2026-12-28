import { useEffect, useState } from 'react'

// Hash routing: GitHub Pages serves only files, so everything after # is
// handled here and links keep working when the page is reloaded.

// matchRoute([{ path: '/notes/:id', page }], '#/notes/42') → { page, params: { id: '42' } }
// The first match wins, so list '/notes/new' before '/notes/:id'.
export function matchRoute(routes, hash) {
  const actual = splitPath(hash.replace(/^#/, ''))
  for (const route of routes) {
    const expected = splitPath(route.path)
    if (expected.length !== actual.length) continue
    const params = {}
    const matches = expected.every((part, i) => {
      if (!part.startsWith(':')) return part === actual[i]
      params[part.slice(1)] = safeDecode(actual[i])
      return true
    })
    if (matches) return { ...route, params }
  }
  return null
}

const splitPath = (path) => path.split('/').filter(Boolean)

function safeDecode(text) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

export function navigate(path) {
  window.location.hash = `#${path}`
}

export function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}
