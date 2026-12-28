import { useState } from 'react'
import { Button, Card, ErrorNote, Field, Page } from '../components/ui.jsx'
import { deleteMyAccount, signIn, signOut, signUp } from '../data/account.js'
import { useSession } from '../lib/session.js'

export default function AccountPage() {
  const { user, ready } = useSession()
  if (!ready) return <Page title="Loading…" />
  return user ? <SignedIn /> : <SignInForm />
}

// Also shown in place of pages that need an account; signing in then reveals
// the page the person was going to.
function SignInForm() {
  const [creating, setCreating] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [checkEmail, setCheckEmail] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (creating) setCheckEmail(!(await signUp(email.trim(), password)))
      else await signIn(email.trim(), password)
    } catch (err) {
      setError(err)
    }
    setBusy(false)
  }

  if (checkEmail) return <Page title="Check your email"><p>We sent a link to {email}. Open it to finish creating your account.</p></Page>
  return (
    <Page title={creating ? 'Create an account' : 'Sign in'}>
      <Card>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Password" type="password" required minLength={creating ? 8 : undefined} autoComplete={creating ? 'new-password' : 'current-password'} hint={creating ? 'At least 8 characters.' : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorNote error={error} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>{creating ? 'Create account' : 'Sign in'}</Button>
            <Button kind="quiet" onClick={() => { setCreating(!creating); setError(null) }}>{creating ? 'I have an account' : 'I need an account'}</Button>
          </div>
        </form>
      </Card>
    </Page>
  )
}

function SignedIn() {
  const { user, isAdmin } = useSession()
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState(null)
  return (
    <Page title="Your account">
      <Card>
        <p className="wrap-anywhere">Signed in as <strong>{user.email}</strong>{isAdmin && ' (admin)'}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={signOut}>Sign out</Button>
          {!confirming && <Button kind="danger" onClick={() => setConfirming(true)}>Delete my account</Button>}
        </div>
        {confirming && (
          <div className="mt-5 space-y-3">
            <p>This deletes your account and everything you added. It can’t be undone.</p>
            <ErrorNote error={error} />
            <div className="flex flex-wrap gap-3">
              <Button kind="danger" onClick={() => deleteMyAccount().catch(setError)}>Delete everything</Button>
              <Button kind="quiet" onClick={() => setConfirming(false)}>Keep my account</Button>
            </div>
          </div>
        )}
      </Card>
    </Page>
  )
}
