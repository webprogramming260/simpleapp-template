// Puts the skills where your coding agent looks for them. Safe to re-run.
//   npm run agent -- claude     .claude/skills (how the template comes)
//   npm run agent -- codex      .agents/skills
import { existsSync, mkdirSync, readFileSync, renameSync, rmdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const folders = { claude: '.claude', codex: '.agents' }

function die(message) {
  console.error(`\nerror: ${message}`)
  process.exit(1)
}

const agent = process.argv[2]?.toLowerCase()
if (!Object.hasOwn(folders, agent ?? '')) die('usage: npm run agent -- claude | codex')

const to = folders[agent]
const from = Object.values(folders).find((folder) => folder !== to)
const hasSkills = (folder) => existsSync(`${root}/${folder}/skills`)

if (hasSkills(from) && hasSkills(to)) die(`Both ${from}/skills and ${to}/skills exist. Keep the one with your changes, delete the other, and run this again.`)
if (!hasSkills(from) && !hasSkills(to)) die('There is no skills folder. Restore it with git, then run this again.')

if (hasSkills(from)) {
  mkdirSync(`${root}/${to}`, { recursive: true })
  try {
    renameSync(`${root}/${from}/skills`, `${root}/${to}/skills`)
  } catch (error) {
    // Windows refuses to move a folder that another program has open.
    die(`Couldn't move the skills (${error.code}). Close your editor and coding agent, and run this again.`)
  }
  try {
    rmdirSync(`${root}/${from}`)
  } catch {
    // Not empty: it also holds that agent's settings, so leave it.
  }
}

// AGENTS.md tells agents where the skills are.
const guide = `${root}/AGENTS.md`
const text = readFileSync(guide, 'utf8')
const updated = text.replaceAll(`${from}/skills`, `${to}/skills`)
if (updated !== text) writeFileSync(guide, updated)

console.log(`The skills are in ${to}/skills. Restart your agent, then commit the change.`)
