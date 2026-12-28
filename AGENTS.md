# Instructions for coding agents

This repository was made from simpleapp-template: a small web app with no server of its own, plus the skills and checks for building it from a spec. The people using it are often students in a web programming class. They must be able to explain the code, so prefer plain code over clever code, and say why when you make a choice.

## How work happens

`specs/app.md` says what the app is. If it doesn't exist, start with the `write-spec` skill. Work goes spec → plan → **the person approves** → build → checks → **the person tries it** → ship.

| Skill (`.claude/skills/<name>/SKILL.md`) | Use it to |
| --- | --- |
| `write-spec` | Turn an idea into `specs/app.md` |
| `build-app` | Build the app, or a new version of it, from the spec |
| `add-entity` | Add something the app stores: table, security, tests, queries, pages |
| `add-edge-function` | Run code that can't be in the browser: secrets, other sites |
| `verify` | Prove the work meets the spec |
| `ship` | Connect Supabase and GitHub, and deploy |

If your tool doesn't load skills by itself, read the file and follow it.

## Where things go

- `app.config.js`: name, id, description and icon colors.
- `src/App.jsx`: the routes table and page frame. `src/pages/`: one file per page. `src/components/ui.jsx`: shared pieces.
- `src/data/`: every query, one file per entity. Pages call these and never import `supabase`.
- `src/lib/`: router, session, `useLoad`, Supabase client.
- `supabase/migrations/`: tables, grants and policies. `supabase/functions/`: Edge Functions.
- `tests/db/` (real policies, in-memory Postgres), `tests/unit/`, `tests/e2e/` (browser, fake Supabase).

`docs/architecture.md` explains how they fit together.

## Rules

1. The database enforces every permission. Hiding a button is for looks. Each "no" in the spec's permission table has a test in `tests/db/`.
2. Never put a secret in the browser code, a `VITE_` variable, or git. Secrets go in Supabase (`npx supabase secrets set`), and the person sets them in their own terminal.
3. Never edit a migration that has been pushed to a hosted project; add a new one. `20260101000000_base.sql` always stays as it is.
4. Never weaken, skip or delete a check to make it pass. If a check is wrong, explain why and ask.
5. Render text from people and other sites as text, never as HTML, and only link to http and https addresses.
6. Every page handles loading, empty and error states, works at phone width, and works from the keyboard.
7. Ask before adding a dependency.
8. Setup, deploying, and anything else that changes a hosted service needs the person's go-ahead.

## Style

Two-space indent, no semicolons, single quotes. PascalCase components, camelCase helpers, snake_case SQL. Colors come from the names in `src/index.css`. Comments say why, not what.

## Commands

- `npm run dev`: the app at http://localhost:5173
- `npm run check`: lint, unit and database tests, build, browser tests. Run it before saying something works.
- `npm test`: unit and database tests only (seconds). One file: `npx vitest run tests/db/notes.test.js`

## Improving the factory

When a skill was unclear, a check missed a bug, or the person had to correct you, add a line to `docs/factory-notes.md`: what happened, and which skill or check should change. The template's owner uses it to improve the template.
