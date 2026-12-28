import { supabase, unwrap } from '../lib/supabase.js'

// Every query for notes. Pages call these functions and never use `supabase`
// themselves. The select aliases turn snake_case columns into camelCase.
const columns = 'id, title, body, createdBy:created_by, createdAt:created_at'

export async function fetchNotes() {
  return unwrap(await supabase.from('notes').select(columns).order('created_at', { ascending: false }).limit(100))
}

// Null when there is no such note.
export async function fetchNote(id) {
  return unwrap(await supabase.from('notes').select(columns).eq('id', id).maybeSingle())
}

const toRow = ({ title, body }) => ({ title: title.trim(), body: body.trim() })

export async function createNote(note) {
  return unwrap(await supabase.from('notes').insert(toRow(note)).select(columns).single())
}

// Row-level security skips rows the person can't change instead of failing, so
// an empty result means "not allowed".
export async function updateNote(id, note) {
  return onlyRow(unwrap(await supabase.from('notes').update(toRow(note)).eq('id', id).select(columns)))
}

export async function deleteNote(id) {
  onlyRow(unwrap(await supabase.from('notes').delete().eq('id', id).select('id')))
}

function onlyRow(rows) {
  if (!rows.length) throw new Error('You are not allowed to change this note.')
  return rows[0]
}
