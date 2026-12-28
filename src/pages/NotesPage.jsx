import { ButtonLink, Card, Loaded, Page } from '../components/ui.jsx'
import { fetchNotes } from '../data/notes.js'
import { useLoad } from '../lib/useLoad.js'

export default function NotesPage() {
  const notes = useLoad(fetchNotes)
  return (
    <Page title="Notes" actions={<ButtonLink to="/notes/new">Add a note</ButtonLink>}>
      <Loaded from={notes}>
        {(list) => (list.length === 0 ? <p className="text-muted">No notes yet. Add the first one.</p> : (
          <ul className="space-y-3">
            {list.map((note) => (
              <li key={note.id}>
                <Card>
                  <a href={`#/notes/${note.id}`} className="font-semibold text-brand wrap-anywhere hover:underline">{note.title}</a>
                  <p className="mt-1 text-sm text-muted">{new Date(note.createdAt).toLocaleDateString()}</p>
                </Card>
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
    </Page>
  )
}
