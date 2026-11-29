const api = 'https://server-psi-seven-f58bp2te5l.vercel.app'
const origin = 'https://quick-gpt-woad.vercel.app'

const dump = async (label, res) => {
  const text = await res.text()
  console.log(`\n[${label}] ${res.status}`)
  console.log('cors-origin:', res.headers.get('access-control-allow-origin'))
  console.log('body:', text.slice(0, 300))
}

console.log('health...')
await dump('health', await fetch(`${api}/api/health`))

console.log('options...')
await dump(
  'options',
  await fetch(`${api}/api/user/register`, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  })
)

const email = `pandu_fix_${Date.now()}@gmail.com`
console.log('register...', email)
await dump(
  'register',
  await fetch(`${api}/api/user/register`, {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name: 'pandu', email, password: 'test1234' }),
  })
)

console.log('\nfrontend asset check...')
const html = await fetch(origin).then((r) => r.text())
const m = html.match(/assets\/index-[^"']+\.js/)
const js = await fetch(`${origin}/${m[0]}`).then((r) => r.text())
console.log('api in bundle:', js.includes('server-psi-seven-f58bp2te5l.vercel.app'))
console.log('localhost in bundle:', js.includes('localhost:3000'))
