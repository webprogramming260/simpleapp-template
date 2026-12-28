// Makes someone an admin. They must have created an account in the app first.
//   npm run admin -- person@example.com              everything
//   npm run admin -- person@example.com 'note/*'     every note
//   npm run admin -- person@example.com '*' remove   take it away
import { die, supabase } from './supabase.mjs'

const [email = '', object = '*', action = 'add'] = process.argv.slice(2)
// Both go into SQL, so allow only characters that can't end the string.
if (!/^[\w.+-]+@[\w.-]+$/.test(email) || !/^(\*|[a-z_]+\/(\*|[A-Za-z0-9-]+))$/.test(object) || !['add', 'remove'].includes(action)) {
  die("usage: npm run admin -- person@example.com ['*' | 'note/*' | 'note/<id>'] [remove]")
}

const user = `(select id from auth.users where lower(email) = lower('${email}'))`
supabase(['db', 'query', '--remote', action === 'remove'
  ? `delete from public.roles where actor = ${user} and object = '${object}' returning object`
  : `insert into public.roles (actor, object, predicate) values (${user}, '${object}', 'admin') on conflict do nothing returning object`])
console.log(action === 'remove' ? 'Removed.' : `${email} is an admin on ${object}. They may need to reload the app.`)
