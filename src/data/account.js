import { supabase, unwrap } from '../lib/supabase.js'

export async function signIn(email, password) {
  unwrap(await supabase.auth.signInWithPassword({ email, password }))
}

// Returns true when signed in, or false when the project requires people to
// confirm their email first (auth.email.enable_confirmations).
export async function signUp(email, password) {
  return Boolean(unwrap(await supabase.auth.signUp({ email, password })).session)
}

export async function signOut() {
  await supabase.auth.signOut({ scope: 'local' })
}

// Deletes the account and, by cascade, everything that belongs to it.
export async function deleteMyAccount() {
  unwrap(await supabase.rpc('delete_my_account'))
  await signOut()
}
