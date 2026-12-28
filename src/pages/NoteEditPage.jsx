import { useState } from 'react'
import { Button, ButtonLink, ErrorNote, Field, Loaded, Page } from '../components/ui.jsx'
import { createNote, fetchNote, updateNote } from '../data/notes.js'
import { navigate } from '../lib/router.js'
import { useLoad } from '../lib/useLoad.js'

// Adds a note (/notes/new) or edits one (/notes/:id/edit).
export default function NoteEditPage({ id }) {
  const note = useLoad(() => (id ? fetchNote(id) : { title: '', body: '' }), [id])
  return (
    <Page title={id ? 'Edit note' : 'Add a note'}>
      <Loaded from={note}>
        {(data) => (data ? <NoteForm id={id} initial={data} /> : <p>That note doesn’t exist, or it was deleted.</p>)}
      </Loaded>
    </Page>
  )
}

function NoteForm({ id, initial }) {
  const [title, setTitle] = useState(initial.title)
  const [body, setBody] = useState(initial.body)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const saved = id ? await updateNote(id, { title, body }) : await createNote({ title, body })
      navigate(`/notes/${saved.id}`)
    } catch (err) {
      setError(err)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {/* The limits match the check constraints on the notes table. */}
      <Field label="Title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
      <Field label="Note" multiline maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} />
      <ErrorNote error={error} />
      <div className="flex gap-3">
        <Button type="submit" disabled={saving || !title.trim()}>{saving ? 'Saving…' : 'Save'}</Button>
        <ButtonLink kind="quiet" to={id ? `/notes/${id}` : '/'}>Cancel</ButtonLink>
      </div>
    </form>
  )
}
