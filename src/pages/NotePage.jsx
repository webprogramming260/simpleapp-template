import { useState } from 'react'
import { Button, ButtonLink, ErrorNote, Loaded, Page } from '../components/ui.jsx'
import { deleteNote, fetchNote } from '../data/notes.js'
import { navigate } from '../lib/router.js'
import { useSession } from '../lib/session.js'
import { useLoad } from '../lib/useLoad.js'

export default function NotePage({ id }) {
  const { user, isAdmin } = useSession()
  const note = useLoad(() => fetchNote(id), [id])
  const isOwner = Boolean(user) && note.data?.createdBy === user.id

  return (
    <Page title={note.data?.title ?? 'Note'}>
      <Loaded from={note}>
        {(data) => (!data ? <p>That note doesn’t exist, or it was deleted.</p> : (
          <>
            <p className="whitespace-pre-wrap wrap-anywhere">{data.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isOwner && <ButtonLink kind="quiet" to={`/notes/${id}/edit`}>Edit</ButtonLink>}
              {(isOwner || isAdmin) && <DeleteButton id={id} />}
            </div>
          </>
        ))}
      </Loaded>
    </Page>
  )
}

function DeleteButton({ id }) {
  const [state, setState] = useState({ step: 'idle' })

  async function remove() {
    setState({ step: 'deleting' })
    try {
      await deleteNote(id)
      navigate('/')
    } catch (error) {
      setState({ step: 'idle', error })
    }
  }

  if (state.step === 'idle') return <><Button kind="danger" onClick={() => setState({ step: 'confirm' })}>Delete</Button><ErrorNote error={state.error} /></>
  return (
    <>
      <Button kind="danger" disabled={state.step === 'deleting'} onClick={remove}>Delete for good</Button>
      <Button kind="quiet" onClick={() => setState({ step: 'idle' })}>Keep it</Button>
    </>
  )
}
