---
name: build-app
description: Build the app, or the next version of it, from an approved specs/app.md. Use when the person says to build the app, implement the spec, or add the features they just added to the spec.
---

# Build the app from its spec

## 1. Plan, and stop

Read `specs/app.md`, `AGENTS.md` and `docs/architecture.md`. If the spec isn't approved, go to `write-spec`.

Show a short plan:
- each table with its columns and what deleting its parent does
- each Edge Function or SQL function, and why the browser can't do that job itself
- the order of work, in slices that can each be tried in the browser
- which test covers each acceptance criterion

**Wait for the person to approve the plan.** They should understand it well enough to explain it.

## 2. Make it theirs (new app only)

- Set `app.config.js`, `name` in `package.json`, and `project_id` in `supabase/config.jsonc`. The id must be unique among the person's apps.
- Set the colors in `src/index.css` and draw `public/logo.svg`; run `npm run icons`. Keep text contrast at 4.5:1 or better.
- Rewrite all of `README.md` from `README.template.md` (next to this file), using the spec. The template's README explains how to start an app, and this one has started. List only what works, and show the person the purpose sentence: it should sound like them.
- Notes is the example entity. Keep it until your first real entity works, then remove its migration, `src/data/notes.js`, its pages and routes, and its tests. Tests in `account.spec.js` and `base.test.js` mention notes; adjust them. Delete the migration only if it has never been pushed to a hosted project; otherwise add one that drops the table.
- When notes is gone, use one of the app's own entities in the places that explain things with notes: the walkthrough in `docs/architecture.md`, the test command in `AGENTS.md`, and the usage text in `scripts/admin.mjs`. Search for `note` to find the rest.

## 3. Build in slices

Work on a branch. For each slice:
1. Add the entity with `add-entity`, or the function with `add-edge-function`.
2. Run its tests, then the page in the browser.
3. Add what now works to `README.md`, and commit with a short message in the imperative.
4. Tell the person what now works, how to try it, and the one idea in this slice worth understanding.

When the spec turns out to be wrong or silent, ask, and update the spec along with the code.

## 4. Finish

Use the `verify` skill. Then offer `ship`.
