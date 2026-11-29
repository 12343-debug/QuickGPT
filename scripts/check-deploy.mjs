const html = await fetch('https://quick-gpt-woad.vercel.app/').then((r) => r.text())
const m = html.match(/assets\/index-[^"']+\.js/)
console.log('asset', m?.[0] || 'none')
if (!m) process.exit(1)
const js = await fetch(`https://quick-gpt-woad.vercel.app/${m[0]}`).then((r) => r.text())
for (const needle of [
  'server-psi-seven-f58bp2te5l.vercel.app',
  'localhost:3000',
  'quick-gpt-server',
  '127.0.0.1:3000',
]) {
  console.log(needle, js.includes(needle))
}
const urls = [...js.matchAll(/https:\/\/[a-z0-9.-]*vercel\.app/gi)].map((x) => x[0])
console.log('vercel urls', [...new Set(urls)].slice(0, 12))
const health = await fetch('https://server-psi-seven-f58bp2te5l.vercel.app/api/health').then((r) =>
  r.json()
)
console.log('api health', health)
