import test from 'node:test'
import assert from 'node:assert/strict'
import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { createApp } from '../server/app.mjs'

test('Cuentas, sesiones, publicaciones y aislamiento en Atlas', { timeout: 120000 }, async t => {
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  // Colecciones exclusivas de esta ejecución. Nunca se borran las colecciones de la app.
  const prefix = `test_${randomUUID().replaceAll('-', '')}_`
  const names = ['users', 'sessions', 'posts', 'comments', 'interactions']
  const db = client.db(process.env.MONGODB_DB)
  const scoped = { collection: name => { assert(names.includes(name)); return db.collection(prefix + name) } }
  let server
  let origin
  async function start(options = {}) {
    const app = await createApp(scoped, { origins: ['http://localhost:5173'], authLimit: 100, ...options })
    server = app.listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    origin = `http://127.0.0.1:${server.address().port}`
  }
  const stop = () => new Promise((resolve, reject) => { server.close(error => error ? reject(error) : resolve()); server.closeIdleConnections() })
  async function request(path, { method = 'GET', body, cookie, headers = {} } = {}) {
    const response = await fetch(origin + '/api' + path, { method, headers: { 'Content-Type': 'application/json', 'X-Yarnon-Request': '1', Origin: 'http://localhost:5173', ...(cookie ? { Cookie: cookie } : {}), ...headers }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) })
    return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0], rawCookie: response.headers.get('set-cookie') }
  }
  const alice = { name: 'Alice', username: 'alice_test', email: 'Alice@example.test', password: 'Testing-password-123' }
  const bob = { name: 'Bob', username: 'bob_test', email: 'bob@example.test', password: 'Testing-password-456' }
  let a, b, secondSession, postId
  try {
    await client.connect()
    await start()
    await t.test('registro validado, unicidad y hashes sin exposición', async () => {
      assert.equal((await request('/state')).status, 401)
      assert.equal((await request('/auth/register', { method: 'POST', body: { ...alice, password: 'short' } })).status, 400)
      a = await request('/auth/register', { method: 'POST', body: alice })
      b = await request('/auth/register', { method: 'POST', body: bob })
      assert.equal(a.status, 201); assert.equal(b.status, 201)
      assert.match(a.rawCookie, /HttpOnly/); assert.match(a.rawCookie, /SameSite=Lax/)
      assert.equal(a.data.user.email, 'alice@example.test')
      assert.equal(a.data.user.passwordHash, undefined)
      assert.equal((await request('/auth/register', { method: 'POST', body: { ...alice, email: 'ALICE@example.test' } })).status, 409)
      assert.equal((await request('/auth/register', { method: 'POST', body: { ...alice, email: 'other@example.test' } })).status, 409)
      const stored = await scoped.collection('users').findOne({ _id: a.data.user.id })
      assert(stored.passwordHash && !stored.passwordHash.includes(alice.password))
      assert.equal(stored.password, undefined)
      assert.equal(await scoped.collection('sessions').countDocuments({ _id: a.cookie.split('=')[1] }), 0)
      const indexes = await scoped.collection('sessions').indexes()
      assert(indexes.some(index => index.expireAfterSeconds === 0))
    })
    await t.test('login, origen, inyección y permisos', async () => {
      assert.equal((await request('/auth/login', { method: 'POST', body: { email: alice.email, password: 'incorrect' } })).status, 401)
      assert.equal((await request('/auth/login', { method: 'POST', body: { email: { $ne: null }, password: alice.password } })).status, 400)
      assert.equal((await request('/auth/login', { method: 'POST', body: alice, headers: { Origin: 'https://otro-sitio.test' } })).status, 403)
      assert.equal((await request('/auth/login', { method: 'POST', body: alice, headers: { 'X-Yarnon-Request': '' } })).status, 403)
      secondSession = await request('/auth/login', { method: 'POST', body: alice })
      assert.equal(secondSession.status, 200)
      assert.equal((await request('/auth/me', { cookie: a.cookie })).data.user.id, a.data.user.id)
    })
    await t.test('publicaciones compartidas con propiedad comprobada por el servidor', async () => {
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const created = await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Proyecto real', image, authorId: b.data.user.id } })
      assert.equal(created.status, 201)
      postId = created.data.post.id
      assert.equal(created.data.post.author.id, a.data.user.id)
      assert.equal((await request(`/posts/${postId}`, { method: 'PATCH', cookie: b.cookie, body: { name: 'Robado' } })).status, 404)
      assert.equal((await request(`/posts/${postId}`, { method: 'DELETE', cookie: b.cookie, body: {} })).status, 404)
      assert.equal((await request(`/posts/${postId}/restore`, { method: 'POST', cookie: b.cookie, body: {} })).status, 404)
      assert.equal((await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { name: 'Editado' } })).status, 200)
      assert.equal((await request(`/posts/${postId}/interaction`, { method: 'PUT', cookie: b.cookie, body: { liked: true, saved: true, viewed: true } })).status, 200)
      assert.equal((await request(`/posts/${postId}/comments`, { method: 'POST', cookie: b.cookie, body: { text: 'Comentario de Bob', authorId: a.data.user.id } })).status, 201)
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.deepEqual(state.saved, [postId]); assert.deepEqual(state.liked, [postId]); assert.deepEqual(state.recents, [postId])
      assert.equal(state.posts[0].comments[0].author.id, b.data.user.id)
      assert(!JSON.stringify(state).includes('passwordHash')); assert(!JSON.stringify(state).includes('example.test'))
      assert.deepEqual((await request('/state', { cookie: a.cookie })).data.saved, [])
    })
    await t.test('perfil único y autoría conservada al cambiar de alias', async () => {
      const profile = { name: 'Alice nueva', username: 'alice_nueva', avatar: '/default-avatar.svg', bio: 'Crochet', level: 'Principiante' }
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { ...profile, username: bob.username } })).status, 409)
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { ...profile, avatar: 'javascript:alert(1)' } })).status, 400)
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: profile })).status, 200)
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.equal(state.posts[0].author.username, '@alice_nueva')
      assert.equal((await request(`/posts/${postId}`, { method: 'DELETE', cookie: a.cookie, body: {} })).status, 200)
      assert.equal((await request('/state', { cookie: b.cookie })).data.posts.length, 0)
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, [])
      assert.equal((await request(`/posts/${postId}/comments`, { method: 'POST', cookie: b.cookie, body: { text: 'Oculto' } })).status, 404)
      assert.equal((await request(`/posts/${postId}/restore`, { method: 'POST', cookie: a.cookie, body: {} })).status, 200)
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, [postId])
    })
    await t.test('sesiones y contenido persisten tras reiniciar la API', async () => {
      await stop(); await start()
      assert.equal((await request('/auth/me', { cookie: a.cookie })).data.user.username, '@alice_nueva')
      assert.equal((await request('/state', { cookie: a.cookie })).data.posts[0].name, 'Editado')
    })
    await t.test('cambio de contraseña invalida otras sesiones y logout revoca la actual', async () => {
      assert.equal((await request('/account/password', { method: 'POST', cookie: a.cookie, body: { currentPassword: 'wrong', newPassword: 'New-password-789' } })).status, 400)
      const changed = await request('/account/password', { method: 'POST', cookie: a.cookie, body: { currentPassword: alice.password, newPassword: 'New-password-789' } })
      assert.equal(changed.status, 200)
      assert.equal((await request('/auth/me', { cookie: secondSession.cookie })).data.user, null)
      assert.equal((await request('/state', { cookie: a.cookie })).status, 401)
      assert.equal((await request('/auth/login', { method: 'POST', body: alice })).status, 401)
      assert.equal((await request('/auth/login', { method: 'POST', body: { ...alice, password: 'New-password-789' } })).status, 200)
      assert.equal((await request('/auth/logout', { method: 'POST', cookie: changed.cookie, body: {} })).status, 200)
      assert.equal((await request('/auth/me', { cookie: changed.cookie })).data.user, null)
      await scoped.collection('sessions').updateMany({ userId: b.data.user.id }, { $set: { expiresAt: new Date(0) } })
      assert.equal((await request('/state', { cookie: b.cookie })).status, 401)
    })
    await t.test('limitación de intentos y cookie segura en producción', async () => {
      await stop(); await start({ production: true, origins: ['https://yarnon.test'], authLimit: 1 })
      const login = await request('/auth/login', { method: 'POST', headers: { Origin: 'https://yarnon.test' }, body: bob })
      assert.equal(login.status, 200); assert.match(login.rawCookie, /Secure/)
      assert.equal((await request('/auth/login', { method: 'POST', headers: { Origin: 'https://yarnon.test' }, body: bob })).status, 429)
    })
  } finally {
    if (server?.listening) await stop()
    for (const name of names) {
      const collectionName = prefix + name
      assert(collectionName.startsWith(prefix) && prefix.startsWith('test_'))
      await db.collection(collectionName).drop().catch(error => { if (error.code !== 26) throw error })
    }
    await client.close()
  }
})
