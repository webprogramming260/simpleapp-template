// A small in-memory stand-in for Supabase, so browser tests need no project.
// It understands the requests simple queries make: select, eq, order and limit,
// insert, update, delete, rpc, password sign-in and Edge Functions. It does NOT
// enforce security; tests/db does that against the real policies.
//
//   const backend = await fakeSupabase(page, { tables: { notes: [] } })
//   backend.tables.notes            what the app has saved
//   backend.rpc.my_function = (args) => result
//   backend.functions['my-fn'] = (body) => result
//   backend.failing = true          table requests fail until it is false

export const ana = { id: '00000000-0000-4000-8000-00000000000a', email: 'ana@example.com', password: 'password-ana' }
export const ben = { id: '00000000-0000-4000-8000-00000000000b', email: 'ben@example.com', password: 'password-ben' }

export async function fakeSupabase(page, { tables = {}, users = [ana, ben], admins = [] } = {}) {
  const backend = { tables, users: [...users], functions: {}, failing: false, user: null }
  backend.rpc = {
    has_role: () => admins.includes(backend.user?.id),
    delete_my_account: () => { backend.users = backend.users.filter((user) => user !== backend.user) },
  }

  await page.route('http://supabase.test/**', async (route) => {
    const request = route.request()
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
    const [status, body] = answer(backend, request)
    return route.fulfill({ status, headers: cors, ...(body === undefined ? {} : { json: body }) })
  })
  return backend
}

// Signs in through the page, the way a person does.
export async function signIn(page, user) {
  await page.goto('/#/account')
  await page.getByLabel('Email').fill(user.email)
  await page.getByLabel('Password').fill(user.password)
  await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click()
  await page.getByText(`Signed in as ${user.email}`).waitFor()
}

function answer(backend, request) {
  const url = new URL(request.url())
  const [, area, , ...rest] = url.pathname.split('/')
  const input = request.postData() ? request.postDataJSON() : {}
  if (area === 'auth') return auth(backend, rest[0], input)
  if (area === 'functions') return [200, backend.functions[rest[0]](input)]
  if (rest[0] === 'rpc') return [200, backend.rpc[rest[1]](input) ?? null]
  if (backend.failing) return [400, { code: 'TEST', message: 'The test made this fail.' }]
  return table(backend, rest[0], request, url.searchParams, input)
}

function auth(backend, action, input) {
  if (action === 'logout') {
    backend.user = null
    return [204]
  }
  if (action === 'signup') {
    if (backend.users.some((user) => user.email === input.email)) return [422, { code: 'user_already_exists', message: 'User already registered' }]
    backend.users.push({ id: crypto.randomUUID(), email: input.email, password: input.password })
  }
  if (action !== 'user') backend.user = backend.users.find((user) => user.email === input.email && user.password === input.password)
  if (!backend.user) return [400, { code: 'invalid_credentials', message: 'Invalid login credentials' }]
  const user = { id: backend.user.id, email: backend.user.email, aud: 'authenticated', role: 'authenticated' }
  if (action === 'user') return [200, user]
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + 3600
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: user.id, exp: expires })}.${encode('test')}`
  return [200, { access_token: token, refresh_token: 'test', token_type: 'bearer', expires_in: 3600, expires_at: expires, user }]
}

function table(backend, name, request, params, input) {
  const rows = backend.tables[name]
  if (!rows) return [404, { code: 'PGRST205', message: `The fake has no table "${name}". Pass it to fakeSupabase().` }]
  const reserved = ['select', 'order', 'limit', 'offset', 'columns', 'on_conflict']
  const filters = [...params].filter(([key]) => !reserved.includes(key))
  const unsupported = filters.find(([, value]) => !value.startsWith('eq.'))
  if (unsupported) return [501, { message: `The fake only knows eq filters, not ${unsupported.join('=')}. Add it to tests/e2e/fakeSupabase.js.` }]
  const matches = (row) => filters.every(([key, value]) => String(row[key]) === value.slice(3))

  let result
  if (request.method() === 'GET') {
    result = rows.filter(matches)
    for (const part of (params.get('order') ?? '').split(',').filter(Boolean).reverse()) {
      const [column, direction] = part.split('.')
      const sign = direction === 'desc' ? -1 : 1
      result.sort((a, b) => (a[column] < b[column] ? -sign : a[column] > b[column] ? sign : 0))
    }
    if (params.has('limit')) result = result.slice(0, Number(params.get('limit')))
  } else if (request.method() === 'POST') {
    const now = new Date().toISOString()
    result = [input].flat().map((row) => ({ id: crypto.randomUUID(), created_by: backend.user?.id, created_at: now, updated_at: now, ...row }))
    rows.push(...result)
  } else if (request.method() === 'PATCH') {
    result = rows.filter(matches).map((row) => Object.assign(row, input))
  } else {
    result = rows.filter(matches)
    backend.tables[name] = rows.filter((row) => !matches(row))
  }

  const output = result.map((row) => project(row, params.get('select')))
  if (!request.headers().accept?.includes('pgrst.object')) return [200, output]
  return output.length === 1 ? [200, output[0]] : [406, { code: 'PGRST116', message: 'Expected one row' }]
}

// select=id,createdBy:created_by
function project(row, select) {
  if (!select || select === '*') return row
  return Object.fromEntries(select.split(',').map((part) => {
    const [alias, column = alias] = part.split(':')
    return [alias, row[column] ?? null]
  }))
}
