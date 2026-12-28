// Fetches a web address that a person typed in. A server that fetches any
// address it is given can be pointed at private machines (server-side request
// forgery), or fed an endless reply, so this checks every hop and stops early.

const maxRedirects = 4

// resolve(hostname) → list of IP addresses; tests pass their own.
export async function safeFetch(address, { maxBytes = 2_000_000, timeoutMs = 10_000, fetch = globalThis.fetch, resolve = resolveWithDeno } = {}) {
  const signal = AbortSignal.timeout(timeoutMs)
  let url = await checkUrl(address, resolve)
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const response = await fetch(url, { redirect: 'manual', signal })
    const location = response.headers.get('location')
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel()
      url = await checkUrl(new URL(location, url), resolve)
      continue
    }
    if (!response.ok) throw new Error(`The site answered with an error (${response.status}).`)
    return { url: url.href, text: await readText(response, maxBytes) }
  }
  throw new Error('The address redirects too many times.')
}

async function checkUrl(address, resolve) {
  let url
  try {
    url = new URL(address)
  } catch {
    throw new Error('That is not a web address.')
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only http and https addresses work.')
  if (url.port || url.username || url.password) throw new Error('Addresses with a port or a password are not allowed.')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIp(host) ? [host] : await resolve(host)
  if (!addresses.length) throw new Error("That site can't be found.")
  if (addresses.some(isPrivate)) throw new Error('That address is not public.')
  return url
}

async function resolveWithDeno(host) {
  const lookups = await Promise.allSettled(['A', 'AAAA'].map((type) => Deno.resolveDns(host, type)))
  return lookups.flatMap((lookup) => (lookup.status === 'fulfilled' ? lookup.value : []))
}

// new URL() has already turned forms like 0x7f.1 into 127.0.0.1.
const isIp = (host) => /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(':')

function isPrivate(ip) {
  // Public IPv6 is 2000::/3. 2002: and 2001:0: can wrap a private IPv4 address.
  if (ip.includes(':')) return !/^[23][0-9a-f]{3}:/i.test(ip) || /^(2002:|2001:(0{1,4})?:)/i.test(ip)
  const [a, b] = ip.split('.').map(Number)
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b < 32) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19))
}

async function readText(response, maxBytes) {
  const chunks = []
  let size = 0
  for await (const chunk of response.body ?? []) {
    size += chunk.length
    if (size > maxBytes) throw new Error('That page is too large.')
    chunks.push(chunk)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return new TextDecoder().decode(bytes)
}
