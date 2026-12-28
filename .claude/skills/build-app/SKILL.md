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
- the slices, in order. A slice is one small feature built all the way through, from the table and its security to the page and its tests, so the person can use it as soon as it is done. Never plan by layer (all tables, then all pages). Make the first slice the smallest one that is useful by itself
- which test covers each acceptance criterion

**Wait for the person to approve the plan.** They should understand it well enough to explain it.

## 2. Make it theirs (new app only)

Do this as part of the first slice.

- Set `app.config.js`, `name` in `package.json`, and `project_id` in `supabase/config.jsonc`. The id must be unique among the person's apps.
- Set the colors in `src/index.css` and draw `public/logo.svg`; run `npm run icons`. Keep text contrast at 4.5:1 or better.
- Rewrite all of `README.md` from `README.template.md` (next to this file), using the spec. The template's README explains how to start an app, and this one has started. List only what works, and show the person the purpose sentence: it should sound like them.
- Notes is the example entity. Copy its patterns for your first real entity. Once that entity's tests pass, remove its migration, `src/data/notes.js`, its pages and routes, and its tests. Tests in `account.spec.js` and `base.test.js` mention notes; adjust them. Delete the migration only if it has never been pushed to a hosted project; otherwise add one that drops the table.
- When notes is gone, use one of the app's own entities in the places that explain things with notes: the walkthrough in `docs/architecture.md`, the test command in `AGENTS.md`, and the usage text in `scripts/admin.mjs`. Search for `note` to find the rest.

## 3. Build the first slice, and put it online

Work on a branch.

1. Build slice 1 with the steps in section 4, up to its commit. Without Supabase, `npm run dev` shows only "Not connected yet", so for now the tests are your proof.
2. Remove notes completely, as described above. This comes before Supabase is connected, so the notes table never reaches the real database.
3. Run `npm run check`.
4. Use the `ship` skill, "First time". Explain why it's worth doing now: account and settings problems are easiest to solve while the app is small, and from here on the person can try every slice for real.

If the person would rather not deploy yet, connect only Supabase (step 1 of `ship`). If they want neither, keep going, and tell them that nobody has tried the app for real yet.

## 4. Build each slice

1. Add the entity with `add-entity`, or the function with `add-edge-function`.
2. Run `npm run check`, and match the slice's acceptance criteria to its tests.
3. Add what now works to `README.md`, and commit with a short message in the imperative.
4. If Supabase is connected and the slice has a migration or function, ask before running `npm run setup`: it changes the database that the live site uses. After that the migration can't be edited, only followed by another.
5. Try it in the browser. Tell the person what now works, how to try it, and the one idea in this slice worth understanding.
6. **Wait for the person to try it.** Fix what they find, then release it with `ship`, "Every time", and start the next slice on a new branch.

When the spec turns out to be wrong or silent, ask, and update the spec along with the code.

## 5. Finish

After the last slice, use the `verify` skill on the whole app, and release any fixes with `ship`.
