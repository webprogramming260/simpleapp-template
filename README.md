# simpleapp-template

A small software factory for web apps: you write a spec, a coding agent builds the app, and automatic checks prove it works before it goes online.

You get a React app with accounts, permissions and an example entity (notes), hosted on GitHub Pages with a Supabase database. There is no server to run.

## Make an app

Before you start, you need:

- [Node](https://nodejs.org) 22.12 or later, and git
- A coding agent, such as [Claude Code](https://claude.com/claude-code) or [Codex](https://developers.openai.com/codex)
- A [GitHub](https://github.com) account, which stores your code and hosts your app
- A free [Supabase](https://supabase.com/dashboard) account, which hosts your database and sign-in. Create only the account for now. You'll create a project in it when your first slice is ready (step 7)

1. On GitHub, choose **Use this template > Create a new repository**, and clone it.
2. Install and check that everything works:

   ```sh
   npm install
   npx playwright install chromium
   npm run check
   ```

3. The template comes ready for Claude Code. **If you use Codex**, move the skills to where it looks for them, and commit the change:

   ```sh
   npm run agent -- codex
   git add -A
   git commit -m "Use Codex"
   ```

   `npm run agent -- claude` switches back. It works the same on Windows, Mac and Linux.

4. Start your agent in the folder and verify that everything has loaded correctly with the prompt:

   > Tell me how you are configured

   This should report that it has read the AGENTS.md and loaded the skills represented by this template (e.g. write-spec, build-app, ...).

5. Run the `write-spec` skill with your idea. It interviews you and writes `specs/app.md`.

   | Agent       | Type                                                      |
   | ----------- | --------------------------------------------------------- |
   | Claude Code | `/write-spec A shared RSS feed reader for my study group` |
   | Codex       | `$write-spec A shared RSS feed reader for my study group` |

   The other skills work the same way: `/name` in Claude Code, `$name` in Codex. Plain language works too ("help me write the spec for a shared RSS feed reader"), but naming the skill makes sure the agent uses it.

6. Approve the spec, then run `build-app`. It proposes a plan that divides your app into **slices**. A slice is one small feature built all the way through, from the database to the page, so you can use it as soon as it's done. Approve the plan when you understand it.

7. The agent builds the first slice, then helps you connect Supabase and put the app online with the `ship` skill. This is when you create a project in your Supabase account. Until then, `npm run dev` shows only "Not connected yet", which is normal. Don't deploy before this step: the template's example notes would end up in your database.

8. For each remaining slice, the agent builds it, you try it, and you merge it to put it online.

9. When the last slice is done, run `verify` to check the whole app against your spec.

```
                       ┌────────── for each slice ──────────┐
 idea ─▶ spec ─▶ plan ─▶ build ─▶ checks ─▶ try it ─▶ deploy ─▶ verify
         you     you     agent    automatic   you       you      agent
       approve  approve                                merge
```

Along the way, the agent replaces this README with one about your app, so keep the template's page open if you want these steps.

You are the engineer: you decide what it does and who may do what, and you should be able to explain how it works. [docs/architecture.md](docs/architecture.md) is the place to start.

To see the whole process with a ready-made spec, copy `specs/examples/shared-feed-reader.md` to `specs/app.md`, read it, and run `build-app`. Tell the agent that you approve the spec.

## What the checks catch

`npm run check` runs all of these, and GitHub runs them on every pull request and before every deploy.

| Check          | Catches                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint           | Mistakes in the code, React rules, HTML injection                                                                                                          |
| Database tests | People reading or changing what they shouldn't. Runs your real migrations and policies in an in-memory Postgres, so there's no Docker or account to set up |
| Guardrails     | Any table without row-level security, any write open to signed-out visitors, any function that skips the policies without being listed                     |
| Unit tests     | Mistakes in logic                                                                                                                                          |
| Browser tests  | Pages that don't do what the spec says, at desktop and phone size                                                                                          |

They use a fake Supabase, so try the live site too.

## Commands

| Command                            | What it does                                                                      |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`                      | Runs the app at http://localhost:5173                                             |
| `npm run check`                    | Every check                                                                       |
| `npm test`                         | Only the unit and database tests                                                  |
| `npm run setup -- <project-ref>`   | Connects a Supabase project and updates it. Run it again after adding a migration |
| `npm run admin -- you@example.com` | Makes someone an admin                                                            |
| `npm run agent -- codex`           | Moves the skills to where Codex looks. `claude` moves them back                   |
| `npm run icons`                    | Makes the app icons from `public/logo.svg`                                        |

## What's inside

| Path                           | What it is                                                 |
| ------------------------------ | ---------------------------------------------------------- |
| `specs/`                       | What to build: the template, an example, and your `app.md` |
| `AGENTS.md`, `.claude/skills/` | How the agent works. With Codex: `.agents/skills/`         |
| `src/`, `supabase/`            | The app: pages and queries, tables and policies            |
| `tests/`, `.github/workflows/` | The checks and the deployment                              |
