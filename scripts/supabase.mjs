import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('..', import.meta.url))

const envFile = `${root}/supabase/.env`
if (existsSync(envFile)) process.loadEnvFile(envFile)
process.env.SITE_URL ||= 'http://localhost:5173/'

// Everyone runs the same CLI version, with nothing to install globally.
const cli = 'supabase@3.8.0'

// Runs the Supabase CLI. By default its output and questions go to the
// terminal; { capture: true } returns what it printed instead.
export function supabase(args, { capture = false } = {}) {
  const windows = process.platform === 'win32'
  const all = ['--yes', cli, '--workdir', root, ...args]
  const result = spawnSync('npx', windows ? all.map(quoteForWindows) : all, {
    cwd: root,
    shell: windows, // npx is a .cmd file there
    encoding: 'utf8',
    stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit'],
  })
  if (result.status !== 0) die(`"supabase ${args.slice(0, 2).join(' ')}" failed. See the message above.`)
  return result.stdout
}

const quoteForWindows = (arg) => (/^[\w@.:=/\\-]+$/.test(arg) ? arg : `"${arg.replace(/"/g, '\\"')}"`)

export function die(message) {
  console.error(`\nerror: ${message}`)
  process.exit(1)
}

export const step = (message) => console.log(`\n==> ${message}`)
