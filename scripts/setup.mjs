// Connects this app to a hosted Supabase project and brings the project up to
// date: migrations, auth settings, Edge Functions, .env.local. Safe to re-run;
// run it again after adding a migration or function.
//   npm run setup -- <project-ref>     first time
//   npm run setup                      later
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { die, root, step, supabase } from './supabase.mjs'

const refFile = `${root}/supabase/.temp/project-ref`
const ref = process.argv[2] || (existsSync(refFile) && readFileSync(refFile, 'utf8').trim())
if (!ref || !/^[a-z]{20}$/.test(ref)) {
  die(`Which Supabase project?
  1. Create a free project at https://supabase.com/dashboard
  2. Copy the 20-letter ID from its address: supabase.com/dashboard/project/<this part>
  3. Run: npx supabase login
  4. Run: npm run setup -- <that ID>`)
}

step(`Linking to project ${ref}`)
supabase(['link', '--project-ref', ref])

step('Applying migrations')
supabase(['db', 'push', '--remote'])

step('Updating auth settings')
supabase(['config', 'push'])

const functionsDir = `${root}/supabase/functions`
const functions = readdirSync(functionsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_')).map((entry) => entry.name)
if (functions.length) {
  step(`Deploying Edge Functions: ${functions.join(', ')}`)
  // serveSignedIn (functions/_shared/http.js) checks the caller itself.
  supabase(['functions', 'deploy', ...functions, '--use-api', '--no-verify-jwt'])
}

step('Writing .env.local')
const keys = JSON.parse(supabase(['projects', 'api-keys', '-o', 'json'], { capture: true }))
const isPublic = (key) => key.type === 'publishable' || key.name === 'anon'
const key = keys.filter(isPublic).sort((a) => (a.type === 'publishable' ? -1 : 1))[0]?.api_key
if (!key) die("Couldn't read the public API key. Copy it from the project's API settings into .env.local (see .env.example).")
const url = `https://${ref}.supabase.co`
writeFileSync(`${root}/.env.local`, `VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_ANON_KEY=${key}\n`)

console.log(`
Done. Start the app with: npm run dev

To deploy, add these repository variables on GitHub (Settings > Secrets and
variables > Actions > Variables). Both are public values:
  VITE_SUPABASE_URL       ${url}
  VITE_SUPABASE_ANON_KEY  ${key}`)
