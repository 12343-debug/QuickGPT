import { readFileSync } from 'fs'
import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'
import path from 'path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const envText = readFileSync(path.join(root, '.env'), 'utf8')
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((l) => l && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const keys = ['MONGODB_URI', 'GEMINI_API_KEY', 'JWT_SECRET', 'AI_MODEL', 'CLIENT_URL']
for (const key of keys) {
  const value = env[key]
  if (!value) {
    console.log(`skip ${key}: empty`)
    continue
  }
  const r = spawnSync(
    'npx',
    ['--yes', 'vercel@latest', 'env', 'add', key, '--environment', 'production', '--value', value, '--yes', '--force', '--sensitive'],
    { cwd: root, encoding: 'utf8', shell: true }
  )
  const out = `${r.stdout || ''}${r.stderr || ''}`
  const ok = /Saved|Created|Updated|Overwrote|added/i.test(out) || r.status === 0
  console.log(`${key}: ${ok ? 'ok' : 'fail'} (exit ${r.status})`)
}
