import app from '../app.config.js'
import { Page } from './components/ui.jsx'
import { matchRoute, useHash } from './lib/router.js'
import { SessionContext, useSession, useSessionState } from './lib/session.js'
import { isConfigured } from './lib/supabase.js'
import AccountPage from './pages/AccountPage.jsx'
import NoteEditPage from './pages/NoteEditPage.jsx'
import NotePage from './pages/NotePage.jsx'
import NotesPage from './pages/NotesPage.jsx'

// Every page. Each gets the :params from its path as props. `signedIn` pages
// show the sign-in form to anyone who isn't.
const routes = [
  { path: '/', page: NotesPage },
  { path: '/notes/new', page: NoteEditPage, signedIn: true },
  { path: '/notes/:id', page: NotePage },
  { path: '/notes/:id/edit', page: NoteEditPage, signedIn: true },
  { path: '/account', page: AccountPage },
]

export default function App() {
  if (!isConfigured) {
    return <Page title="Not connected yet"><p>Run <code>npm run setup</code> to connect a Supabase project, then restart <code>npm run dev</code>. See README.md.</p></Page>
  }
  return <ConnectedApp />
}

function ConnectedApp() {
  const session = useSessionState()
  const hash = useHash()
  const route = matchRoute(routes, hash)

  let content
  if (!route) content = <Page title="Page not found"><a href="#/" className="text-brand underline">Go home</a></Page>
  else if (route.signedIn && !session.ready) content = <Page title="Loading…" />
  else if (route.signedIn && !session.user) content = <AccountPage />
  // The key gives each address a fresh page instead of one with old form state.
  else content = <route.page key={hash} {...route.params} />

  return (
    <SessionContext value={session}>
      <div className="flex min-h-dvh flex-col">
        <Header />
        {content}
        <Footer />
      </div>
    </SessionContext>
  )
}

function Header() {
  const { user } = useSession()
  return (
    <header className="border-b border-line bg-surface">
      <nav aria-label="Main" className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
        <a href="#/" className="font-bold text-brand">{app.name}</a>
        <a href="#/account" className="text-sm font-semibold text-muted hover:text-ink">{user ? 'Account' : 'Sign in'}</a>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line px-5 py-4 text-center text-xs text-muted">
      {app.name} · Version {__BUILD__.version}, {new Date(__BUILD__.builtAt).toLocaleDateString()}
    </footer>
  )
}
