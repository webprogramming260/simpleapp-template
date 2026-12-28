// Shared building blocks. Use these before adding new styles.

const buttonStyles = {
  primary: 'bg-brand text-white hover:bg-brand-strong',
  quiet: 'border border-line bg-surface text-ink hover:border-brand',
  danger: 'border border-danger bg-surface text-danger hover:bg-danger-pale',
}
const buttonBase = 'inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold no-underline transition disabled:cursor-not-allowed disabled:opacity-50'

export function Button({ kind = 'primary', ...props }) {
  return <button type="button" {...props} className={`${buttonBase} ${buttonStyles[kind]}`} />
}

// A link that looks like a button. `to` is a route: <ButtonLink to="/notes/new">
export function ButtonLink({ kind = 'primary', to, ...props }) {
  return <a {...props} href={`#${to}`} className={`${buttonBase} ${buttonStyles[kind]}`} />
}

export function Page({ title, actions, children }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-bold wrap-anywhere">{title}</h1>
        {actions}
      </div>
      {children}
    </main>
  )
}

export function Card({ children }) {
  return <div className="rounded-xl border border-line bg-surface p-5">{children}</div>
}

const inputStyle = 'mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base'

export function Field({ label, multiline = false, hint, ...props }) {
  const Input = multiline ? 'textarea' : 'input'
  return (
    <label className="block text-sm font-semibold">
      {label}
      <Input rows={multiline ? 6 : undefined} {...props} className={`${inputStyle} font-normal`} />
      {hint && <span className="mt-1 block font-normal text-muted">{hint}</span>}
    </label>
  )
}

export function ErrorNote({ error }) {
  if (!error) return null
  return <p role="alert" className="rounded-lg bg-danger-pale px-4 py-3 text-sm text-danger">{error.message}</p>
}

// The loading and error states of useLoad; renders children(data) when ready.
export function Loaded({ from, children }) {
  if (from.loading) return <p role="status" className="text-muted">Loading…</p>
  if (from.error) return <div className="space-y-3"><ErrorNote error={from.error} /><Button kind="quiet" onClick={from.reload}>Try again</Button></div>
  return children(from.data)
}
