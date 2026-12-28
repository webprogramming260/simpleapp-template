# Architecture

There is no server to write or run. The browser talks straight to a hosted Postgres database, and the database decides what each person may do.

```
 GitHub Pages ──── HTML, CSS, JS ───▶ Browser (React)
                                        │
                      public key + the person's sign-in token
                                        ▼
                      Supabase:  Auth · REST API · Edge Functions
                                        │
                                        ▼
                      Postgres:  grants and row-level security policies
```

## Following one request

Ana opens a note and presses Save.

1. `src/pages/NoteEditPage.jsx` calls `updateNote(id, …)` from `src/data/notes.js`.
2. The Supabase client sends `PATCH /rest/v1/notes?id=eq.…` with the public key and Ana's token.
3. Supabase checks the token's signature and runs the SQL as the `authenticated` role, with `auth.uid()` set to Ana's id.
4. Postgres checks the **grant**: may this role update these columns?
5. Postgres checks the **policy**: is this row's `created_by` Ana? Rows that don't pass are treated as if they weren't there.
6. The triggers set `updated_at`, the changed row comes back, and the page shows it.

If Ben sends the same request from the browser console, steps 1 and 2 are his to change. Steps 3 to 5 aren't. That is why the rules live there.

## Compared with a server you write

| With Express | Here |
| --- | --- |
| Route handlers | REST API that Supabase makes from the tables |
| Middleware that checks the user | Grants and policies in `supabase/migrations/` |
| Validation in the handler | Check constraints on columns |
| Several steps in one endpoint | A SQL function, called with `supabase.rpc()` |
| Calling another service with a secret key | An Edge Function in `supabase/functions/` |
| `express.static` | GitHub Pages |

This suits apps that mostly read and write records. Payments, long-running jobs, or complicated rules across many tables call for a server.

## Choices

- **Hash addresses (`#/notes/1`).** GitHub Pages serves files, so `/notes/1` would be a 404 on reload.
- **Roles as actor / object / predicate.** One table covers "admin of everything", "admin of notes" and "admin of this note". `npm run admin` manages it.
- **Email and password, unconfirmed.** This works without an email service, but someone can sign up with an address that isn't theirs, and a forgotten password can't be reset by email. For a real audience, set up an SMTP service in `supabase/config.jsonc` and turn on `enable_confirmations`.
- **Installable, but not offline.** The service worker stores the app's files, not its data. The app opens without a connection and shows errors where data would be.
- **Two kinds of test for two kinds of mistake.** `tests/db` runs the real migrations in Postgres, inside the test process, and proves who can do what. `tests/e2e` drives a real browser against a fake Supabase and proves the pages work. The fake enforces nothing, so a passing browser test says nothing about security. Neither one touches your hosted project, so try the deployed app too.
