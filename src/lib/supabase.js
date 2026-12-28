import { createClient } from '@supabase/supabase-js'
import app from '../../app.config.js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured = Boolean(url && anonKey)

// The key is public. Row-level security (supabase/migrations) decides what each
// person can read and write.
export const supabase = isConfigured
  ? createClient(url, anonKey, { auth: { storageKey: `${app.id}-auth` } })
  : null

// Unwraps a Supabase response: returns the data, or throws an Error whose
// message can be shown to the person using the app.
export function unwrap({ data, error }) {
  if (error) throw friendlyError(error)
  return data
}

const messages = {
  23505: 'That already exists.',
  23503: 'Something else still depends on this.',
  23514: 'One of the values is not allowed. Check the lengths and try again.',
  42501: 'You are not allowed to do that.',
}

export function friendlyError(error) {
  const text = messages[error.code]
    || (/fetch|network/i.test(error.message || '') ? "Couldn't reach the server. Check your connection and try again." : error.message)
  return Object.assign(new Error(text || 'Something went wrong. Try again.'), { cause: error })
}
