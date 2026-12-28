---
name: ship
description: Connect the app to Supabase and GitHub Pages and deploy it, for the first time or after changes. Use when the person wants the app online, wants to run it against a real database, or has new migrations or functions to release.
---

# Ship

These steps change hosted services. Say what each one does, and get the person's go-ahead first. They do the sign-ins themselves, and you never ask for a password or a secret key.

## First time

1. **Supabase.** The person creates a free project at https://supabase.com/dashboard and runs `npx supabase login`. Then run `npm run setup -- <project-ref>`. It asks before each change and writes `.env.local`.
2. **Try it.** Run `npm run dev` and create an account in the app. The person's own account becomes admin with `npm run admin -- their@email`.
3. **GitHub Pages.** In the repository: Settings > Pages > Source: **GitHub Actions**. Then Settings > Secrets and variables > Actions > **Variables**: add the two values that setup printed. Pages on a private repository needs a paid or education plan.
4. **Protect main.** Settings > Rules: require a pull request, and the `Lint, tests and build` and `Browser tests` checks.
5. **Deploy.** Merge to `main`. When the Deploy workflow is done, copy the site's address into `supabase/.env` as `SITE_URL` (see `supabase/.env.example`) and run `npm run setup` again. Add it to `README.md` as the live site.

## Every time

1. `verify` has passed, and the work is in a pull request with green checks.
2. If there are new migrations or functions, run `npm run setup` before merging, so the database is ready when the new pages arrive. A migration must keep the version that is live now working: add first, and remove in a later release.
3. The person merges.
4. Open the live site and go through the main criteria, signed out and signed in. The tests used a fake Supabase, so this is the first time the real pieces meet.

## If it breaks

- **The site is broken:** revert the merge; it deploys the previous version.
- **"Not connected yet":** the repository variables were missing when it was built. Add them and run Deploy again.
- **Everything is slow or failing after a quiet week:** the free project may be paused. Restore it in the Supabase dashboard.
