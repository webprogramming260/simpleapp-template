# simpleapp-template

A small software factory for web apps: you write a spec, a coding agent builds the app, and automatic checks prove it works before it goes online.

You get a React app with accounts, permissions and an example entity (notes), hosted on GitHub Pages with a Supabase database. There is no server to run.

## Make an app

You need [Node](https://nodejs.org) 22.12 or later, git, and a coding agent such as [Claude Code](https://claude.com/claude-code) or [Codex](https://developers.openai.com/codex).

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

6. Approve the spec, then run `build-app`. Approve its plan, and it builds the app in slices you can try. It also replaces this README with one about your app.
7. Run `ship` to connect Supabase and GitHub Pages.

```
 idea ─▶ spec ─▶ plan ─▶ build ─▶ checks ─▶ try it ─▶ deploy
         you     you     agent    automatic   you       you
       approve  approve                                merge
```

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
