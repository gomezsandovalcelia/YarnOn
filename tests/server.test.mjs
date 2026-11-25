import test from 'node:test'
import assert from 'node:assert/strict'
import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { createApp } from '../server/app.mjs'
import { youtubeId } from '../shared/youtube.mjs'

test('YouTube acepta vídeos conocidos y rechaza URLs ajenas o incompletas', () => {
  for (const url of ['https://www.youtube.com/watch?v=M7lc1UVf-VE', 'https://youtu.be/M7lc1UVf-VE?si=example', 'https://youtube.com/shorts/M7lc1UVf-VE', 'https://m.youtube.com/live/M7lc1UVf-VE', 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE']) assert.equal(youtubeId(url), 'M7lc1UVf-VE')
  for (const url of ['javascript:alert(1)', 'https://youtube.com.evil.test/watch?v=M7lc1UVf-VE', 'https://youtu.be/short', 'https://youtube.com/playlist?list=xxx', 'https://user:pass@youtube.com/watch?v=M7lc1UVf-VE', 'not a url']) assert.equal(youtubeId(url), null)
})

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
  let a, b, secondSession, postId, attachmentId
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n')
  const download = (cookie, id = attachmentId) => fetch(`${origin}/api/posts/${postId}/attachments/${id}`, { headers: cookie ? { Cookie: cookie } : {} })
  try {
    await client.connect()
    await start()
    await t.test('registro validado, unicidad y hashes sin exposición', async () => {
      assert.equal((await request('/state')).status, 401)
      assert.equal((await request('/auth/register', { method: 'POST', body: { ...alice, password: 'short' } })).status, 400)
      assert.equal((await request('/auth/register', { method: 'POST', body: { ...alice, password: '          ' } })).status, 400)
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
      // Cookies manipuladas y entradas mal formadas: sin errores 500 ni mensajes en inglés
      for (const cookie of ['yarnon_session=' + encodeURIComponent('j:{"a":1}'), 'yarnon_session=x']) assert.equal((await request('/auth/logout', { method: 'POST', cookie, body: {} })).status, 200)
      assert.equal((await request('/auth/login', { method: 'POST', body: { ...alice, password: 'x'.repeat(129) } })).data.error, 'Correo o contraseña incorrectos.')
      assert.equal((await request('/posts/%E0%A4%A')).data.error, 'Solicitud no válida.')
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
      await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { description: 'Pasos', level: 'Principiante', material: 'Lana', files: ['a.pdf'] } })
      const edited = await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { name: 'Editado' } })
      assert.equal(edited.status, 200)
      // Lo que no se envía no cambia
      assert.equal(edited.data.post.description, 'Pasos'); assert.equal(edited.data.post.level, 'Principiante'); assert.equal(edited.data.post.material, 'Lana'); assert.deepEqual(edited.data.post.files, ['a.pdf'])
      assert.equal((await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: {} })).status, 400)
      for (const fake of ['data:image/png;base64,' + Buffer.from('<script>alert(1)</script>').toString('base64'), 'data:image/png;base64,A', image.replace('image/png', 'image/jpeg')]) assert.equal((await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { image: fake } })).status, 400)
      assert.equal((await request(`/posts/${postId}/interaction`, { method: 'PUT', cookie: b.cookie, body: { saved: true, viewed: true } })).status, 200)
      assert.equal((await request(`/posts/${postId}/comments`, { method: 'POST', cookie: b.cookie, body: { text: 'Comentario de Bob', authorId: a.data.user.id } })).status, 201)
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.deepEqual(state.saved, [postId]); assert.equal(state.liked, undefined); assert.deepEqual(state.recents, [postId])
      assert.equal(state.posts[0].comments[0].author.id, b.data.user.id)
      assert(!JSON.stringify(state).includes('passwordHash')); assert(!JSON.stringify(state).includes('example.test'))
      assert.deepEqual((await request('/state', { cookie: a.cookie })).data.saved, [])
    })
    await t.test('YouTube y patrones: persistencia, descarga íntegra, límites y propiedad', async () => {
      const attachment = { name: 'patrón.pdf', data: pdf.toString('base64') }
      const changed = await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { youtubeUrl: 'https://youtu.be/M7lc1UVf-VE?si=test', attachments: [attachment] } })
      assert.equal(changed.status, 200)
      assert.equal(changed.data.post.youtubeUrl, 'https://www.youtube.com/watch?v=M7lc1UVf-VE')
      attachmentId = changed.data.post.attachments[0].id
      assert.equal(changed.data.post.attachments[0].data, undefined)
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.equal(state.posts[0].attachments[0].size, pdf.length)
      assert(!JSON.stringify(state).includes(attachment.data))
      const file = await download(b.cookie)
      assert.equal(file.status, 200)
      assert.match(file.headers.get('content-disposition'), /^attachment;/)
      assert.equal(file.headers.get('x-content-type-options'), 'nosniff')
      assert.deepEqual(Buffer.from(await file.arrayBuffer()), pdf)
      assert.equal((await download()).status, 401)
      assert.equal((await download(a.cookie, 'unknown')).status, 404)
      const patch = body => request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body })
      assert.equal((await patch({ youtubeUrl: 'https://evil.test/watch?v=M7lc1UVf-VE' })).status, 400)
      assert.equal((await patch({ attachments: [{ name: 'fake.pdf', data: Buffer.from('<script>bad</script>').toString('base64') }] })).status, 400)
      assert.equal((await patch({ attachments: [{ name: 'file.exe', data: attachment.data }] })).status, 400)
      assert.equal((await patch({ attachments: Array(4).fill(attachment) })).status, 400)
      assert.equal((await patch({ attachments: [{ name: 'large.pdf', data: Buffer.alloc(3 * 1024 * 1024 + 1).toString('base64') }] })).status, 400)
      assert.equal((await patch({ attachments: [{ id: randomUUID() }] })).status, 400)
      assert.equal((await patch({ attachments: [{ id: attachmentId }, { id: attachmentId }] })).status, 400)
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      assert.equal((await request('/posts', { method: 'POST', cookie: b.cookie, body: { name: 'Copiado', image, attachments: [{ id: attachmentId }] } })).status, 400)
      assert.equal((await request(`/posts/${postId}`, { method: 'PATCH', cookie: b.cookie, body: { attachments: [] } })).status, 404)
      assert.equal((await patch({ attachments: [{ id: attachmentId }] })).status, 200)
      assert.equal((await patch({ youtubeUrl: '', attachments: [] })).status, 200)
      assert.equal((await download(a.cookie)).status, 404)
      const replacement = await patch({ youtubeUrl: 'https://youtube.com/shorts/M7lc1UVf-VE', attachments: [attachment] })
      assert.equal(replacement.status, 200)
      attachmentId = replacement.data.post.attachments[0].id
    })
    await t.test('perfil único y autoría conservada al cambiar de alias', async () => {
      const profile = { name: 'Alice nueva', username: 'alice_nueva', avatar: '/default-avatar.svg', bio: 'Crochet', level: 'Principiante' }
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { ...profile, username: bob.username } })).status, 409)
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { ...profile, avatar: 'javascript:alert(1)' } })).status, 400)
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: profile })).status, 200)
      const partial = await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { name: 'Alice nueva' } })
      assert.equal(partial.data.user.bio, 'Crochet'); assert.equal(partial.data.user.level, 'Principiante'); assert.equal(partial.data.user.username, '@alice_nueva')
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: {} })).status, 400)
      // La foto se sirve aparte: ni /state ni los comentarios la repiten
      const avatar = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const photo = await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { avatar } })
      assert.match(photo.data.user.avatar, /^\/api\/users\/[^/]+\/avatar\?v=\d+$/)
      assert.equal((await request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { avatar: photo.data.user.avatar } })).status, 400)
      const served = await fetch(origin + photo.data.user.avatar, { headers: { Cookie: b.cookie } })
      assert.equal(served.status, 200); assert.equal(served.headers.get('content-type'), 'image/png'); assert.equal(served.headers.get('x-content-type-options'), 'nosniff')
      assert.deepEqual(Buffer.from(await served.arrayBuffer()), Buffer.from(avatar.split(',')[1], 'base64'))
      assert.equal((await fetch(origin + photo.data.user.avatar)).status, 401)
      assert.equal((await fetch(`${origin}/api/users/${b.data.user.id}/avatar`, { headers: { Cookie: a.cookie } })).status, 404)
      await request(`/posts/${postId}/comments`, { method: 'POST', cookie: a.cookie, body: { text: 'Con foto' } })
      const seen = (await request('/state', { cookie: b.cookie })).data
      assert.equal(seen.posts[0].author.avatar, photo.data.user.avatar)
      assert.equal(seen.posts[0].comments.at(-1).author.avatar, photo.data.user.avatar)
      assert(!JSON.stringify(seen.posts.map(p => [p.author, p.comments])).includes('data:image'))
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.equal(state.posts[0].author.username, '@alice_nueva')
      assert.equal((await request(`/posts/${postId}`, { method: 'DELETE', cookie: a.cookie, body: {} })).status, 200)
      assert.equal((await download(b.cookie)).status, 404)
      assert.equal((await request('/state', { cookie: b.cookie })).data.posts.length, 0)
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, [])
      assert.equal((await request(`/posts/${postId}/comments`, { method: 'POST', cookie: b.cookie, body: { text: 'Oculto' } })).status, 404)
      assert.equal((await request(`/posts/${postId}/restore`, { method: 'POST', cookie: a.cookie, body: {} })).status, 200)
      assert.equal((await download(b.cookie)).status, 200)
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, [postId])
    })
    await t.test('una pestaña con otra cuenta no lee ni escribe con la sesión actual', async () => {
      const as = (id, path, method = 'GET', body) => request(path, { method, cookie: b.cookie, body, headers: { 'X-Yarnon-User': id } })
      const before = (await request('/state', { cookie: b.cookie })).data
      for (const [path, method, body] of [['/state'], [`/posts/${postId}/comments`, 'POST', { text: 'De otra cuenta' }], ['/account/profile', 'PATCH', { username: 'suplantada', bio: 'X' }], [`/posts/${postId}/interaction`, 'PUT', { saved: false }], ['/auth/logout', 'POST', {}]]) {
        const rejected = await as(a.data.user.id, path, method, body)
        assert.equal(rejected.status, 409); assert.equal(rejected.data.reason, 'ACCOUNT_CHANGED')
      }
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data, before)
      assert.equal((await as(a.data.user.id, '/auth/me')).data.user.id, b.data.user.id)
      assert.equal((await as(b.data.user.id, '/state')).status, 200)
      assert.equal((await request('/state', { headers: { 'X-Yarnon-User': a.data.user.id } })).status, 401)
    })
    await t.test('sesiones y contenido persisten tras reiniciar la API', async () => {
      await stop(); await start()
      assert.equal((await request('/auth/me', { cookie: a.cookie })).data.user.username, '@alice_nueva')
      assert.equal((await request('/state', { cookie: a.cookie })).data.posts[0].name, 'Editado')
      assert.deepEqual(Buffer.from(await (await download(a.cookie)).arrayBuffer()), pdf)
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
    await t.test('tras un proxy de confianza, el límite de intentos es por cliente', async () => {
      const from = ip => request('/auth/login', { method: 'POST', headers: { Origin: 'https://yarnon.test', 'X-Forwarded-For': ip }, body: bob })
      await stop(); await start({ production: true, origins: ['https://yarnon.test'], authLimit: 1, trustProxy: 1 })
      assert.equal((await from('203.0.113.1')).status, 200)
      assert.equal((await from('203.0.113.1')).status, 429)
      assert.equal((await from('203.0.113.2')).status, 200)
      // Solo cuenta lo que añade el proxy: una IP inventada por el cliente no esquiva el límite
      assert.equal((await from('198.51.100.9, 203.0.113.2')).status, 429)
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
