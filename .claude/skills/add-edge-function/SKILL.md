---
name: add-edge-function
description: Add a Supabase Edge Function for work the browser can't do - calling an API with a secret key, fetching other websites (CORS), or writing rows people may not write themselves. Use when a feature needs server-side code.
---

# Add an Edge Function

First check that it's needed. Changes to your own tables belong in policies or a SQL function. Public APIs that send CORS headers can be called from the browser.

## Write it

Put the logic in `supabase/functions/<name>/<logic>.js` as plain functions that take their input and return a result, with nothing from Deno, so `tests/unit/` can test them. Keep `index.ts` (the name Supabase looks for) thin:

```js
import { UserError, serveSignedIn } from '../_shared/http.js'
import { safeFetch } from '../_shared/safeFetch.js'
import { parseThing } from './parseThing.js'

serveSignedIn(async ({ body, supabase }) => {
  if (typeof body.id !== 'string') throw new UserError('Which one?')
  // ...
})
```

Add an entry in `supabase/config.jsonc` under `"functions"`, `"<name>": { "verify_jwt": false }`, because `serveSignedIn` checks the caller.

- **Callers:** `serveSignedIn` refuses anyone signed out. Check roles with `supabase.rpc('has_role', …)`.
- **Database:** the `supabase` it gives you acts as the caller, under row-level security. For rows people may not write themselves, make a second client with `Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')`. That client skips every policy, so check the caller and the input first, and use it only for those rows.
- **Addresses people type in:** always `safeFetch`, never `fetch`.
- **What comes back from other sites is untrusted.** Limit how much you accept, keep text as text, drop links that aren't http or https, and use a maintained parser instead of regular expressions for XML and HTML.
- **Secrets:** the person runs `npx supabase secrets set NAME=value` in their own terminal. Never ask for the value in the chat. Read it with `Deno.env.get('NAME')`.
- **Cost:** a call to a paid API needs a limit per person, enforced in the database.

## Call it

In `src/data/<entity>.js`:

```js
const { data, error } = await supabase.functions.invoke('refresh-feed', { body: { id } })
if (error) throw new Error((await error.context?.json?.().catch(() => null))?.error || 'Something went wrong. Try again.')
```

## Test it

- `tests/unit/`: the logic, with saved examples of real replies in `tests/fixtures/`, including broken and hostile ones. Tests never call live sites.
- `tests/e2e/`: set `backend.functions['<name>']` in the fake.

Neither runs the function in Deno. After `npm run setup` deploys it, try it for real, and tell the person that is the part only a live try can prove. Pay special attention to `safeFetch`, which needs `Deno.resolveDns` there.
