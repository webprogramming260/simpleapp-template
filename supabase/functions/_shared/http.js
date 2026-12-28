// Shared by Edge Functions: CORS, JSON replies, and who is calling.
import { createClient } from 'npm:@supabase/supabase-js@2'

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
}

export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers })

// Throw this for problems the person can act on; other errors stay in the logs.
export class UserError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

// serveSignedIn(async ({ body, user, supabase }) => result)
// Refuses callers who aren't signed in. `supabase` acts as the caller, so
// row-level security still applies.
export function serveSignedIn(handler) {
  Deno.serve(async (request) => {
    if (request.method === 'OPTIONS') return new Response('ok', { headers })
    try {
      const authorization = request.headers.get('Authorization') ?? ''
      const supabase = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_ANON_KEY'), {
        global: { headers: { Authorization: authorization } },
      })
      const { data: { user } } = await supabase.auth.getUser(authorization.replace(/^Bearer\s+/i, ''))
      if (!user) throw new UserError('Sign in first.', 401)
      const body = await request.json().catch(() => ({}))
      return json(await handler({ body, user, supabase }))
    } catch (error) {
      if (error instanceof UserError) return json({ error: error.message }, error.status)
      console.error(error)
      return json({ error: 'Something went wrong. Try again.' }, 500)
    }
  })
}
