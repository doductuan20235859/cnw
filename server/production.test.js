import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Both are read while app.js loads, so set them before importing it.
process.env.NODE_ENV = 'production'
process.chdir(await mkdtemp(join(tmpdir(), 'xkld-')))
await mkdir('dist/assets', { recursive: true })
await writeFile('dist/index.html', 'game page')
await writeFile('dist/assets/app.js', 'script')
const { app } = await import('./app.js')

async function listen(t) {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  return 'http://127.0.0.1:' + server.address().port
}

test('Production serves the game and keeps 404 for missing files and API routes', async (t) => {
  const root = await listen(t)
  for (const path of ['/', '/game/bank']) {
    const page = await fetch(root + path)
    assert.equal(page.status, 200)
    assert.equal(await page.text(), 'game page')
    assert.equal(page.headers.get('cache-control'), 'no-cache')
  }
  const asset = await fetch(root + '/assets/app.js')
  assert.equal(await asset.text(), 'script')
  assert.equal(asset.headers.get('cache-control'), 'public, max-age=86400')
  for (const path of ['/assets/missing.js', '/.env', '/package.json']) {
    assert.equal((await fetch(root + path)).status, 404, path)
  }
  const api = await fetch(root + '/api/missing')
  assert.equal(api.status, 404)
  assert.match(api.headers.get('content-type'), /json/)
})

test('Login limits follow the real client IP and the account', async (t) => {
  const root = await listen(t)
  // The short password is rejected after the limiters and before any database call.
  const attempt = async (path, forwarded, email) => (await fetch(root + '/api/auth/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-XKLD-Client': 'web', 'X-Forwarded-For': forwarded },
    body: JSON.stringify({ email, password: 'short' }),
  })).status

  for (let i = 0; i < 10; i++) {
    assert.equal(await attempt('login', `9.9.9.${i}, 203.0.113.1`, 'an@example.test'), 400)
  }
  assert.equal(await attempt('login', '9.9.9.99, 203.0.113.1', ' AN@example.test '), 429)
  assert.equal(await attempt('login', '203.0.113.1', 'binh@example.test'), 400)
  assert.equal(await attempt('login', '203.0.113.2', 'an@example.test'), 400)

  for (let i = 0; i < 45; i++) {
    assert.equal(await attempt('register', '203.0.113.3', `p${i}@example.test`), 400)
    assert.equal(await attempt('login', '203.0.113.3', `p${i}@example.test`), 400)
  }
  for (let i = 0; i < 10; i++) await attempt('login', '203.0.113.3', `q${i}@example.test`)
  assert.equal(await attempt('register', '203.0.113.3', 'last@example.test'), 429)
})
