import { useCallback, useEffect, useState } from 'react'

// Loads data for a page and tracks its state:
//   const notes = useLoad(fetchNotes)
//   const note = useLoad(() => fetchNote(id), [id])
// Gives { data, error, loading, reload }. Late answers for old deps are ignored.
export function useLoad(load, deps = []) {
  const [result, setResult] = useState({ key: null })
  const [version, setVersion] = useState(0)
  const key = JSON.stringify([version, ...deps])

  useEffect(() => {
    let current = true
    Promise.resolve().then(load).then(
      (data) => current && setResult({ key, data }),
      (error) => current && setResult({ key, error }),
    )
    return () => { current = false }
    // `key` stands for deps; `load` is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const settled = result.key === key
  return { data: settled ? result.data : undefined, error: settled ? result.error : undefined, loading: !settled, reload }
}
