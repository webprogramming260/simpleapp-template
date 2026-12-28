# <App name>

<Who it's for and what it lets them do, from the spec's Purpose. One or two sentences.>

**Live site:** <address, added by the ship skill; leave this line out until then>

## What you can do

<Three to six things that work today, in the words of the person using the app. Add to it as slices are finished.>

## Run it on your computer

You need [Node](https://nodejs.org) 22.12 or later.

```sh
npm install
npx playwright install chromium
```

Copy `.env.example` to `.env.local` and fill in the two public values from the Supabase project. Then:

```sh
npm run dev
```

## How it works

<One short paragraph: the browser talks to Supabase, the database's policies decide who can do what, and what each Edge Function is for, if there are any.>

| What it stores | Who can see it | Who can change it |
| --- | --- | --- |
| <one row per entity, from the spec> | | |

- [specs/app.md](specs/app.md): what the app does, and the acceptance criteria
- [docs/architecture.md](docs/architecture.md): how the pieces fit together

## Change it

<How this team works: update the spec with `write-spec`, build with `build-app`, check with `verify`, release with `ship`. Use the form for their agent: `/name` in Claude Code, `$name` in Codex.>

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app at http://localhost:5173 |
| `npm run check` | Lint, unit and database tests, build, browser tests |
| `npm run setup` | Applies new migrations and functions to the Supabase project |
| `npm run admin -- you@example.com` | Makes someone an admin |

Built from [simpleapp-template](https://github.com/leesjensen/simpleapp-template).
