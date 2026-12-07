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
  const names = ['users', 'sessions', 'posts', 'comments', 'interactions', 'results', 'questions', 'answers', 'archived', 'videos', 'videoChunks']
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
      const sent = await request(`/posts/${postId}/comments`, { method: 'POST', cookie: b.cookie, body: { text: 'Comentario de Bob', authorId: a.data.user.id, createdAt: '2020-01-01T00:00:00.000Z' } })
      assert.equal(sent.status, 201)
      // La fecha la pone el servidor
      assert(Math.abs(Date.now() - Date.parse(sent.data.comment.createdAt)) < 60000)
      const state = (await request('/state', { cookie: b.cookie })).data
      assert.deepEqual(state.saved, [postId]); assert.equal(state.liked, undefined); assert.deepEqual(state.recents, [postId])
      assert.equal(state.posts[0].comments[0].author.id, b.data.user.id)
      assert.equal(state.posts[0].comments[0].createdAt, sent.data.comment.createdAt); assert(Date.parse(state.posts[0].createdAt))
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
    await t.test('patrón escrito: se guarda, se edita, se quita y se valida', async () => {
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const pattern = { size: '10 cm', materials: ['20 g de algodón', 'Aguja de 3 mm'], sections: [{ title: '', steps: ['V1: *1 pb, 1 aum*; rep 6 veces (18)'] }] }
      const created = await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Con patrón', image, pattern: { ...pattern, extra: 1 } } })
      assert.equal(created.status, 201)
      assert.deepEqual(created.data.post.pattern, pattern)
      const id = created.data.post.id
      const patch = (body, cookie = a.cookie) => request(`/posts/${id}`, { method: 'PATCH', cookie, body })
      const find = async () => (await request('/state', { cookie: b.cookie })).data.posts.find(p => p.id === id)
      assert.deepEqual((await find()).pattern, pattern)
      assert.equal((await patch({ pattern: null }, b.cookie)).status, 404)
      // Lo que no se envía no cambia
      assert.deepEqual((await patch({ name: 'Otro nombre' })).data.post.pattern, pattern)
      const only = { size: '', materials: [' Lana '], sections: [] }
      assert.deepEqual((await patch({ pattern: only })).data.post.pattern, { ...only, materials: ['Lana'] })
      for (const bad of [{}, 'texto', { size: '', materials: [], sections: [] }, { ...pattern, materials: [' '] }, { ...pattern, materials: Array(41).fill('x') }, { ...pattern, materials: ['x'.repeat(201)] }, { ...pattern, sections: [{ title: 'Vacía', steps: [] }] }, { ...pattern, sections: [{ title: { $gt: '' }, steps: ['x'] }] }, { ...pattern, sections: [{ title: '', steps: ['x'.repeat(601)] }] }, { ...pattern, sections: Array(13).fill(pattern.sections[0]) }, { ...pattern, sections: [{ title: '', steps: Array(40).fill('x'.repeat(600)) }] }]) assert.equal((await patch({ pattern: bad })).status, 400, JSON.stringify(bad).slice(0, 80))
      assert.equal((await patch({ pattern: null })).data.post.pattern, null)
      assert.equal((await find()).pattern, null)
      assert.equal((await request(`/posts/${id}`, { method: 'DELETE', cookie: a.cookie, body: {} })).status, 200)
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
    await t.test('ver un proyecto no reordena los guardados, tampoco los antiguos sin savedAt', async () => {
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const other = (await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Otro', image } })).data.post.id
      const interact = (id, body) => request(`/posts/${id}/interaction`, { method: 'PUT', cookie: b.cookie, body })
      const before = (await request('/state', { cookie: b.cookie })).data.saved
      await interact(other, { saved: true })
      await scoped.collection('interactions').updateMany({ userId: b.data.user.id }, { $unset: { savedAt: '' } })
      const saved = [other, ...before]
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, saved)
      for (const id of before) await interact(id, { viewed: true })
      assert.deepEqual((await request('/state', { cookie: b.cookie })).data.saved, saved)
      await interact(other, { saved: false })
      assert.equal((await request(`/posts/${other}`, { method: 'DELETE', cookie: a.cookie, body: {} })).status, 200)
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
    await t.test('resultados: foto enlazada al proyecto, permisos, ocultar y proyecto borrado', async () => {
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const carol = await request('/auth/register', { method: 'POST', body: { name: 'Carol', username: 'carol_test', email: 'carol@example.test', password: 'Testing-password-321' } })
      const gallery = async cookie => (await request(`/posts/${postId}/results`, { cookie })).data
      const share = (cookie, body = { image, note: ' Con hilo fino ' }) => request(`/posts/${postId}/results`, { method: 'POST', cookie, body })
      const photo = (id, cookie) => fetch(`${origin}/api/results/${id}/image`, { headers: cookie ? { Cookie: cookie } : {} })
      assert.equal((await share()).status, 401)
      assert.equal((await share(a.cookie)).status, 400) // proyecto propio
      assert.equal((await share(b.cookie, { image: 'data:image/png;base64,' + Buffer.from('<script>').toString('base64') })).status, 400)
      assert.equal((await share(b.cookie, { image, note: 'x'.repeat(501) })).status, 400)
      assert.equal((await request('/posts/unknown/results', { method: 'POST', cookie: b.cookie, body: { image } })).status, 404)
      const created = await share(b.cookie, { image, note: ' Con hilo fino ', authorId: a.data.user.id, hidden: true })
      assert.equal(created.status, 201)
      const { result } = created.data
      assert.equal(result.author.id, b.data.user.id); assert.equal(result.note, 'Con hilo fino'); assert.equal(result.hidden, false)
      assert.deepEqual([result.project.id, result.project.name, result.project.author.id], [postId, 'Editado', a.data.user.id])
      assert.equal((await share(b.cookie)).status, 409)
      assert.equal((await Promise.all([share(carol.cookie), share(carol.cookie)])).filter(r => r.status === 201).length, 1)

      const seen = await gallery(a.cookie)
      assert.equal(seen.total, 2); assert.equal(seen.mine, null); assert.equal(seen.more, false)
      assert(!/base64|example\.test|passwordHash/.test(JSON.stringify(seen)))
      assert.equal((await gallery(b.cookie)).mine.id, result.id)
      assert(!JSON.stringify((await request('/state', { cookie: a.cookie })).data).includes(result.id))
      assert.equal((await photo(result.id)).status, 401)
      const file = await photo(result.id, a.cookie)
      assert.equal(file.headers.get('content-type'), 'image/png')
      assert.deepEqual(Buffer.from(await file.arrayBuffer()), Buffer.from(image.split(',')[1], 'base64'))

      // Solo quien la subió la edita o elimina; solo quien publicó el proyecto la oculta
      const call = (path, method, cookie, body = {}) => request(`/results/${result.id}${path}`, { method, cookie, body })
      assert.equal((await call('', 'PATCH', a.cookie, { note: 'Robado' })).status, 404)
      assert.equal((await call('', 'DELETE', a.cookie)).status, 404)
      assert.equal((await request(`/results/${result.id}`, { cookie: a.cookie })).status, 404)
      assert.equal((await call('/hidden', 'PUT', b.cookie, { hidden: true })).status, 404)
      assert.equal((await call('/hidden', 'PUT', carol.cookie, { hidden: true })).status, 404)
      assert.equal((await call('', 'PATCH', b.cookie)).status, 400)
      assert.equal((await call('', 'PATCH', b.cookie, { note: 'Nueva nota' })).data.result.note, 'Nueva nota')
      assert.equal((await photo(result.id, a.cookie)).status, 200)

      // El nombre y la descripción del proyecto van enlazados, no copiados
      const made = async cookie => (await request(`/users/${b.data.user.id}/results`, { cookie })).data
      await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { name: 'Bolso', description: 'Pasos' } })
      const linked = (await made(carol.cookie)).results[0].project
      assert.deepEqual([linked.name, linked.description], ['Bolso', 'Pasos'])

      // Oculta: fuera de la galería, sigue en su perfil, y no vuelve borrándola y subiéndola otra vez
      assert.equal((await call('/hidden', 'PUT', a.cookie, { hidden: true })).status, 200)
      assert.equal((await gallery(carol.cookie)).total, 1)
      assert(!(await gallery(carol.cookie)).results.some(r => r.id === result.id))
      assert((await gallery(a.cookie)).results.find(r => r.id === result.id).hidden)
      assert.equal((await gallery(b.cookie)).mine.hidden, true)
      assert.equal((await made(carol.cookie)).results[0].hidden, false)
      assert.equal((await call('', 'DELETE', b.cookie)).status, 200)
      assert.equal((await photo(result.id, b.cookie)).status, 404)
      assert.equal((await made(b.cookie)).total, 0)
      assert.equal((await share(b.cookie)).data.result.hidden, true)
      assert.equal((await call('/hidden', 'PUT', a.cookie, { hidden: false })).status, 200)
      assert.equal((await gallery(carol.cookie)).total, 2)

      // Proyecto borrado: la foto se conserva en el perfil, sin descripción ni autoría
      await request(`/posts/${postId}`, { method: 'DELETE', cookie: a.cookie, body: {} })
      assert.equal((await request(`/posts/${postId}/results`, { cookie: b.cookie })).status, 404)
      assert.equal((await share(carol.cookie)).status, 404)
      assert.equal((await call('/hidden', 'PUT', a.cookie, { hidden: true })).status, 404)
      const orphan = (await made(carol.cookie)).results[0].project
      assert.deepEqual([orphan.available, orphan.name, orphan.description, orphan.author], [false, 'Bolso', '', undefined])
      assert.equal((await call('', 'PATCH', b.cookie, { note: '' })).status, 200)
      await request(`/posts/${postId}/restore`, { method: 'POST', cookie: a.cookie, body: {} })
      assert.equal((await made(carol.cookie)).results[0].project.available, true)
      assert.equal((await call('', 'DELETE', b.cookie)).status, 200)
      assert.equal(await scoped.collection('results').countDocuments({ _id: result.id }), 0)
      await request(`/posts/${postId}`, { method: 'PATCH', cookie: a.cookie, body: { name: 'Editado' } })
    })
    await t.test('perfil público sin datos privados y resultados por páginas', async () => {
      const profile = await request(`/users/${a.data.user.id}`, { cookie: b.cookie })
      assert.equal(profile.data.user.username, '@alice_nueva')
      assert(!/example\.test|passwordHash|authVersion/.test(JSON.stringify(profile.data)))
      assert.equal((await request(`/users/${a.data.user.id}`)).status, 401)
      assert.equal((await request('/users/unknown', { cookie: b.cookie })).status, 404)
      const made = Array.from({ length: 30 }, (_, i) => ({ _id: `r${i}`, postId: `p${i}`, authorId: b.data.user.id, note: '', projectName: `P${i}`, imageAt: new Date(), createdAt: new Date(i), hidden: false, deleted: false }))
      await scoped.collection('results').insertMany(made)
      const path = `/users/${b.data.user.id}/results`
      const first = (await request(path, { cookie: a.cookie })).data
      const second = (await request(`${path}?offset=24`, { cookie: a.cookie })).data
      assert.deepEqual([first.results.length, first.more, first.total, second.results.length, second.more], [24, true, 30, 6, false])
      assert.equal(new Set([...first.results, ...second.results].map(r => r.id)).size, 30)
      assert.equal((await request(`${path}?offset=-1`, { cookie: a.cookie })).status, 400)
    })
    await t.test('vídeo del proyecto: subida, propiedad, rangos, cambio y borrado', async () => {
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      // MP4 de 2,5 MB: ocupa tres trozos
      const mp4 = Buffer.alloc(2.5 * 1024 * 1024, 0).map((_, i) => i % 251)
      Buffer.from([0, 0, 0, 24]).copy(mp4, 0); Buffer.from('ftypisom').copy(mp4, 4)
      const upload = (cookie, body = mp4, type = 'video/mp4') => fetch(`${origin}/api/videos`, { method: 'POST', body, headers: { 'Content-Type': type, 'X-Yarnon-Request': '1', Origin: 'http://localhost:5173', ...(cookie ? { Cookie: cookie } : {}) } })
      const uploaded = async cookie => (await (await upload(cookie)).json()).video.id
      const watch = (id, cookie, range) => fetch(`${origin}/api/posts/${id}/video`, { headers: { ...(cookie ? { Cookie: cookie } : {}), ...(range ? { Range: range } : {}) } })

      assert.equal((await upload()).status, 401)
      assert.equal((await upload(a.cookie, Buffer.from('no es un vídeo'))).status, 400)
      assert.equal((await upload(a.cookie, mp4, 'text/plain')).status, 400)
      assert.equal((await upload(a.cookie, mp4, 'image/png')).status, 400)
      assert.equal((await upload(a.cookie, Buffer.alloc(31 * 1024 * 1024))).status, 413)
      const webm = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(100)])
      assert.equal((await upload(a.cookie, webm, 'video/webm')).status, 201)

      const first = await uploaded(a.cookie)
      assert.equal((await request('/posts', { method: 'POST', cookie: b.cookie, body: { name: 'Ajeno', image, videoId: first } })).status, 400)
      assert.equal((await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Mal', image, videoId: 'x' } })).status, 400)
      const created = await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Con vídeo', image, videoId: first } })
      assert.equal(created.status, 201)
      const id = created.data.post.id
      assert.equal(created.data.post.video.url, `/api/posts/${id}/video?v=${first}`)
      // Un vídeo solo sirve para una publicación
      assert.equal((await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Otra', image, videoId: first } })).status, 400)

      assert.equal((await watch(id)).status, 401)
      const full = await watch(id, b.cookie)
      assert.equal(full.status, 200); assert.equal(full.headers.get('accept-ranges'), 'bytes'); assert.equal(full.headers.get('content-type'), 'video/mp4')
      assert(Buffer.from(await full.arrayBuffer()).equals(mp4))
      // Entre dos trozos, el final y fuera del vídeo
      const middle = await watch(id, b.cookie, 'bytes=1048570-1048585')
      assert.equal(middle.status, 206); assert.equal(middle.headers.get('content-range'), `bytes 1048570-1048585/${mp4.length}`)
      assert(Buffer.from(await middle.arrayBuffer()).equals(mp4.subarray(1048570, 1048586)))
      assert(Buffer.from(await (await watch(id, b.cookie, 'bytes=-10')).arrayBuffer()).equals(mp4.subarray(-10)))
      assert(Buffer.from(await (await watch(id, b.cookie, 'bytes=2621000-')).arrayBuffer()).equals(mp4.subarray(2621000)))
      for (const range of [`bytes=${mp4.length}-`, 'bytes=-', 'bytes=5-2', 'items=0-1']) assert.equal((await watch(id, b.cookie, range)).status, 416, range)
      assert(!JSON.stringify((await request('/state', { cookie: b.cookie })).data).includes('ftyp'))

      // Cambiarlo borra el anterior; quitarlo, también
      const second = await uploaded(a.cookie)
      assert.equal((await request(`/posts/${id}`, { method: 'PATCH', cookie: b.cookie, body: { videoId: second } })).status, 404)
      const changed = await request(`/posts/${id}`, { method: 'PATCH', cookie: a.cookie, body: { videoId: second } })
      assert.equal(changed.data.post.video.url, `/api/posts/${id}/video?v=${second}`)
      assert.equal(await scoped.collection('videos').countDocuments({ _id: first }), 0); assert.equal(await scoped.collection('videoChunks').countDocuments({ videoId: first }), 0)
      assert.equal((await request(`/posts/${id}`, { method: 'PATCH', cookie: a.cookie, body: { videoId: second, name: 'Igual' } })).status, 200)
      const removed = await request(`/posts/${id}`, { method: 'PATCH', cookie: a.cookie, body: { videoId: null } })
      assert.equal(removed.data.post.video, null)
      assert.equal(await scoped.collection('videoChunks').countDocuments({ videoId: second }), 0)
      assert.equal((await watch(id, b.cookie)).status, 404)
      // Las publicaciones sin vídeo
      assert.equal((await request(`/posts/${id}`, { cookie: b.cookie })).data.post.video, null)
      assert.equal((await request(`/posts/${id}`, { method: 'DELETE', cookie: a.cookie, body: {} })).status, 200)
    })
    await t.test('dudas: preguntar, responder, permisos, novedades y preferencia', async () => {
      await stop(); await start() // los límites por minuto empiezan de cero
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const carol = await request('/auth/login', { method: 'POST', body: { email: 'carol@example.test', password: 'Testing-password-321' } })
      const pattern = { size: '', materials: [], sections: [{ title: 'Cuerpo', steps: ['V1: 6 pb', 'V2: 12 pb'] }] }
      const id = (await request('/posts', { method: 'POST', cookie: a.cookie, body: { name: 'Con dudas', image, pattern } })).data.post.id
      const ask = (cookie, body, post = id) => request(`/posts/${post}/questions`, { method: 'POST', cookie, body })
      const list = async (cookie, post = id) => (await request(`/posts/${post}/questions`, { cookie })).data
      const thread = (qid, cookie) => request(`/questions/${qid}`, { cookie })
      const answer = (qid, cookie, text = 'Respuesta') => request(`/questions/${qid}/answers`, { method: 'POST', cookie, body: { text, authorId: a.data.user.id } })
      const box = async (cookie, which) => (await request(`/account/questions?box=${which}`, { cookie })).data.questions
      const news = async cookie => (await request('/account/questions/news', { cookie })).data
      const seen = async (qid, cookie) => request(`/questions/${qid}/seen`, { method: 'PUT', cookie, body: { until: (await thread(qid, cookie)).data.question.activityAt } })
      const accept = value => request('/account/profile', { method: 'PATCH', cookie: a.cookie, body: { acceptsQuestions: value } })

      assert.equal((await ask(undefined, { text: 'x' })).status, 401)
      for (const path of [`/posts/${id}/questions`, '/questions/x', '/account/questions?box=asked', '/account/questions/news']) assert.equal((await request(path)).status, 401)
      assert.equal((await ask(a.cookie, { text: 'Mía' })).status, 400) // proyecto propio
      assert.equal((await ask(b.cookie, { text: 'x' }, 'unknown')).status, 404)
      for (const text of ['', '   ', '​⁠ ', 'ㅤ', 'x'.repeat(1001), { $gt: '' }, undefined]) assert.equal((await ask(b.cookie, { text })).status, 400, String(text).slice(0, 20))
      for (const step of [{ section: 0, step: 1, text: 'Inventado' }, { section: 4, step: 0, text: 'V1: 6 pb' }, { section: 0, step: 9, text: 'V1: 6 pb' }]) assert.equal((await ask(b.cookie, { text: 'x', step })).status, 409)
      assert.equal((await ask(b.cookie, { text: 'x', step: { section: -1, step: 0, text: '' } })).status, 400)

      const asked = await ask(b.cookie, { text: ' ¿Cuántos puntos? ', step: { section: 0, step: 1, text: 'V2: 12 pb' }, authorId: a.data.user.id, ownerId: b.data.user.id, resolved: true, answerCount: 9 })
      assert.equal(asked.status, 201)
      const q = asked.data.question
      assert.deepEqual([q.text, q.author.id, q.project.author.id, q.resolved, q.answers, q.unread], ['¿Cuántos puntos?', b.data.user.id, a.data.user.id, false, 0, false])
      assert.deepEqual(q.step, { section: 'Cuerpo', number: 2, text: 'V2: 12 pb' })
      // La copia del paso aguanta los cambios del patrón
      await request(`/posts/${id}`, { method: 'PATCH', cookie: a.cookie, body: { pattern: null, name: 'Otro nombre' } })
      assert.equal((await thread(q.id, carol.cookie)).data.question.step.text, 'V2: 12 pb')
      assert.equal((await thread(q.id, carol.cookie)).data.question.project.name, 'Otro nombre')

      // Novedades: quien publicó, por la duda; quien preguntó, por las respuestas
      assert.deepEqual(await news(a.cookie), { received: 1, asked: 0 }); assert.deepEqual(await news(b.cookie), { received: 0, asked: 0 })
      assert.equal((await box(a.cookie, 'received'))[0].unread, true)
      assert.equal((await box(a.cookie, 'asked')).length, 0); assert.equal((await box(b.cookie, 'asked'))[0].id, q.id)
      await seen(q.id, a.cookie)
      assert.deepEqual(await news(a.cookie), { received: 0, asked: 0 })
      const first = await answer(q.id, carol.cookie)
      assert.equal(first.status, 201); assert.equal(first.data.answer.author.id, carol.data.user.id)
      assert.deepEqual(await news(a.cookie), { received: 1, asked: 0 }); assert.deepEqual(await news(b.cookie), { received: 0, asked: 1 }); assert.deepEqual(await news(carol.cookie), { received: 0, asked: 0 })
      // Marcar como visto algo anterior no se lleva la respuesta nueva
      await request(`/questions/${q.id}/seen`, { method: 'PUT', cookie: b.cookie, body: { until: q.createdAt } })
      assert.deepEqual(await news(b.cookie), { received: 0, asked: 1 })
      assert.equal((await request(`/questions/${q.id}/seen`, { method: 'PUT', cookie: b.cookie, body: { until: { $gt: '' } } })).status, 400)
      await seen(q.id, b.cookie)
      assert.deepEqual(await news(b.cookie), { received: 0, asked: 0 })
      for (const text of ['', '​', 'x'.repeat(2001)]) assert.equal((await answer(q.id, b.cookie, text)).status, 400)
      const second = await answer(q.id, b.cookie, 'Gracias')
      assert.deepEqual(await news(b.cookie), { received: 0, asked: 0 })
      const own = await answer(q.id, a.cookie, 'De nada')
      const full = (await thread(q.id, carol.cookie)).data
      assert.deepEqual([full.question.answers, full.answers.map(x => x.text), full.accepts], [3, ['Respuesta', 'Gracias', 'De nada'], true])
      assert.deepEqual([full.question.youtubeUrl, full.answers[0].youtubeUrl], ['', ''])

      // Vídeo de YouTube opcional, en la duda y en la respuesta, guardado siempre con la misma forma
      const video = 'https://www.youtube.com/watch?v=M7lc1UVf-VE'
      for (const youtubeUrl of ['https://evil.test/watch?v=M7lc1UVf-VE', 'javascript:alert(1)', { $gt: '' }, 'x'.repeat(2049)]) {
        assert.equal((await ask(carol.cookie, { text: 'Con vídeo', youtubeUrl })).status, 400)
        assert.equal((await request(`/questions/${q.id}/answers`, { method: 'POST', cookie: carol.cookie, body: { text: 'Con vídeo', youtubeUrl } })).status, 400)
      }
      const filmed = await ask(carol.cookie, { text: 'Mira el vídeo', youtubeUrl: ' https://youtu.be/M7lc1UVf-VE?si=x ' })
      assert.equal(filmed.status, 201); assert.equal(filmed.data.question.youtubeUrl, video)
      const filmedAnswer = await request(`/questions/${filmed.data.question.id}/answers`, { method: 'POST', cookie: a.cookie, body: { text: 'Así', youtubeUrl: 'https://youtube.com/shorts/M7lc1UVf-VE' } })
      assert.equal(filmedAnswer.status, 201); assert.equal(filmedAnswer.data.answer.youtubeUrl, video)
      const filmedThread = (await thread(filmed.data.question.id, b.cookie)).data
      assert.deepEqual([filmedThread.question.youtubeUrl, filmedThread.answers[0].youtubeUrl], [video, video])
      assert.equal((await request(`/questions/${filmed.data.question.id}`, { method: 'DELETE', cookie: carol.cookie, body: {} })).status, 200)
      assert(!/example\.test|passwordHash|data:image|"news"/.test(JSON.stringify([full, await list(carol.cookie), await box(a.cookie, 'received')])))
      assert(!JSON.stringify((await request('/state', { cookie: b.cookie })).data).includes(q.id))

      // Solo quien preguntó la marca como resuelta
      const resolve = (cookie, resolved = true) => request(`/questions/${q.id}/resolved`, { method: 'PUT', cookie, body: { resolved } })
      assert.equal((await resolve(a.cookie)).status, 404); assert.equal((await resolve(carol.cookie)).status, 404); assert.equal((await resolve(b.cookie, 'sí')).status, 400)
      assert.equal((await resolve(b.cookie)).status, 200); assert.equal((await list(carol.cookie)).questions[0].resolved, true)
      assert.equal((await resolve(b.cookie, false)).status, 200)

      // Borra quien lo escribió o quien publicó el proyecto
      const drop = (path, cookie) => request(path, { method: 'DELETE', cookie, body: {} })
      assert.equal((await drop(`/answers/${first.data.answer.id}`, b.cookie)).status, 404)
      assert.equal((await drop(`/answers/${own.data.answer.id}`, carol.cookie)).status, 404)
      assert.equal((await drop(`/questions/${q.id}`, carol.cookie)).status, 404)
      assert.equal((await drop(`/answers/${second.data.answer.id}`, b.cookie)).status, 200)
      assert.equal((await drop(`/answers/${first.data.answer.id}`, a.cookie)).status, 200)
      assert.equal((await drop(`/answers/${first.data.answer.id}`, a.cookie)).status, 404)
      assert.equal((await list(b.cookie)).questions[0].answers, 1)

      // Sin dudas: se leen, pero nadie pregunta ni responde; la preferencia no sale en el perfil público
      assert.equal((await request('/auth/me', { cookie: a.cookie })).data.user.acceptsQuestions, true)
      assert.equal((await accept('no')).status, 400)
      assert.equal((await accept(false)).data.user.acceptsQuestions, false)
      assert.equal((await ask(b.cookie, { text: 'Otra' })).status, 403)
      for (const cookie of [a.cookie, b.cookie, carol.cookie]) assert.equal((await answer(q.id, cookie)).status, 403)
      assert.equal((await list(b.cookie)).accepts, false); assert.equal((await thread(q.id, b.cookie)).data.answers.length, 1)
      assert.equal((await request(`/users/${a.data.user.id}`, { cookie: b.cookie })).data.user.acceptsQuestions, undefined)
      await accept(true)
      assert.equal((await answer(q.id, carol.cookie)).status, 201)

      // Proyecto borrado: no se ve en ningún sitio, y vuelve al restaurarlo
      assert.equal((await news(b.cookie)).asked, 1)
      await request(`/posts/${id}`, { method: 'DELETE', cookie: a.cookie, body: {} })
      assert.equal((await thread(q.id, b.cookie)).status, 404); assert.equal((await answer(q.id, b.cookie)).status, 404); assert.equal((await request(`/posts/${id}/questions`, { cookie: b.cookie })).status, 404)
      assert.equal((await box(b.cookie, 'asked')).length, 0); assert.equal((await box(a.cookie, 'received')).length, 0); assert.equal((await news(b.cookie)).asked, 0)
      await request(`/posts/${id}/restore`, { method: 'POST', cookie: a.cookie, body: {} })
      assert.equal((await box(b.cookie, 'asked')).length, 1); assert.equal((await news(b.cookie)).asked, 1)

      // Al borrar la duda se van sus respuestas
      assert.equal((await drop(`/questions/${q.id}`, b.cookie)).status, 200)
      assert.equal((await thread(q.id, a.cookie)).status, 404)
      assert.equal(await scoped.collection('answers').countDocuments({ questionId: q.id }), 0)

      // Páginas sin saltos ni repetidos, con fechas iguales y borrando entre medias
      const many = Array.from({ length: 25 }, (_, i) => ({ _id: `q${String(i).padStart(2, '0')}`, postId: id, ownerId: a.data.user.id, authorId: b.data.user.id, text: `D${i}`, step: null, resolved: false, answerCount: 0, news: [], activityAt: new Date(1000 + Math.floor(i / 5)), createdAt: new Date(1000 + Math.floor(i / 5)) }))
      await scoped.collection('questions').insertMany(many)
      const pages = async path => {
        const ids = []
        let next = ''
        do {
          const { data } = await request(path + (next && `${path.includes('?') ? '&' : '?'}before=${next}`), { cookie: b.cookie })
          ids.push(...data.questions.map(x => x.id)); next = data.next
          if (ids.length === 10) await scoped.collection('questions').deleteOne({ _id: ids[0] })
        } while (next)
        return ids
      }
      const expected = many.map(x => x._id).reverse()
      assert.deepEqual(await pages(`/posts/${id}/questions`), expected)
      assert.equal((await list(b.cookie)).total, 24)
      assert.deepEqual(await pages('/account/questions?box=asked'), expected.slice(1))
      for (const before of ['x', '1', '1_', '1_{"$gt":""}', '9999999999999999_a']) assert.equal((await request(`/posts/${id}/questions?before=${encodeURIComponent(before)}`, { cookie: b.cookie })).status, 400, before)
      for (const bad of ['', '?box=otra', '?box[$ne]=x']) assert.equal((await request(`/account/questions${bad}`, { cookie: b.cookie })).status, 400)

      // Tope de respuestas, sin pasarse al enviar dos a la vez
      await scoped.collection('questions').updateOne({ _id: 'q05' }, { $set: { answerCount: 199 } })
      assert.deepEqual((await Promise.all([answer('q05', b.cookie), answer('q05', carol.cookie)])).map(r => r.status).sort(), [201, 409])

      // Límite por cuenta, no por IP; lo rechazado no cuenta
      await stop(); await start({ questionLimit: 2, answerLimit: 1 })
      assert.equal((await ask(b.cookie, { text: '' })).status, 400)
      assert.equal((await ask(b.cookie, { text: '1' })).status, 201); assert.equal((await ask(b.cookie, { text: '2' })).status, 201); assert.equal((await ask(b.cookie, { text: '3' })).status, 429)
      assert.equal((await ask(carol.cookie, { text: '1' })).status, 201)
      assert.equal((await answer('q06', b.cookie)).status, 201); assert.equal((await answer('q06', b.cookie)).status, 429); assert.equal((await answer('q06', carol.cookie)).status, 201)
      await request(`/posts/${id}`, { method: 'DELETE', cookie: a.cookie, body: {} })
    })
    await t.test('notificaciones: comentarios, dudas, respuestas y fotos en lo propio', async () => {
      await stop(); await start() // los límites por minuto empiezan de cero
      const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
      const account = async name => {
        const { cookie, data } = await request('/auth/register', { method: 'POST', body: { name, username: `${name}_avisos`, email: `${name}@avisos.test`, password: 'Testing-password-654' } })
        return { cookie, id: data.user.id }
      }
      const [dora, eva] = [await account('dora'), await account('eva')]
      const send = async (who, path, body, method = 'POST') => (await request(path, { method, cookie: who.cookie, body })).data
      const list = async (who, query = '') => (await request(`/account/notifications${query}`, { cookie: who.cookie })).data
      const count = async who => (await request('/account/notifications/count', { cookie: who.cookie })).data.count
      const see = (who, until) => request('/account/notifications/seen', { method: 'PUT', cookie: who.cookie, body: { until } })
      for (const path of ['', '/count']) assert.equal((await request(`/account/notifications${path}`)).status, 401)
      const id = (await send(dora, '/posts', { name: 'Con avisos', image })).post.id
      assert.deepEqual(await list(dora), { notifications: [], next: null }); assert.equal(await count(dora), 0)

      // Lo propio no avisa, ni a quien lo hace
      await send(dora, `/posts/${id}/comments`, { text: 'Mío' })
      await send(eva, `/posts/${id}/comments`, { text: 'x'.repeat(500) })
      const { result } = await send(eva, `/posts/${id}/results`, { image, note: 'Con lana' })
      const { question } = await send(eva, `/posts/${id}/questions`, { text: '¿Qué aguja?' })
      await send(dora, `/questions/${question.id}/answers`, { text: 'La de 3' })
      await send(eva, `/questions/${question.id}/answers`, { text: 'Gracias' })
      const first = (await list(dora)).notifications
      assert.deepEqual(first.map(n => n.type), ['answer', 'question', 'result', 'comment'])
      assert(first.every(n => n.unread && n.author.id === eva.id && n.project.id === id && n.project.name === 'Con avisos'))
      assert.deepEqual([first[0].questionId, first[0].asked, first[1].questionId, first[2].result.id, first[2].text, first[3].text.length], [question.id, false, question.id, result.id, 'Con lana', 200])
      assert.equal(await count(dora), 4)
      const evas = (await list(eva)).notifications
      assert.deepEqual([evas.length, evas[0].type, evas[0].asked, evas[0].author.id], [1, 'answer', true, dora.id])
      assert(!(await list(b)).notifications.some(n => n.project.id === id))
      assert(!/avisos\.test|passwordHash|base64|notificationsSeenAt/.test(JSON.stringify([first, evas, (await request('/auth/me', { cookie: dora.cookie })).data.user.notificationsSeenAt])))

      // Vistas hasta donde se ha visto; nunca hacia atrás ni al futuro
      for (const until of ['x', { $gt: '' }, undefined]) assert.equal((await see(dora, until)).status, 400)
      assert.equal((await see(dora, first[1].createdAt)).status, 200)
      assert.equal(await count(dora), 1); assert.deepEqual((await list(dora)).notifications.map(n => n.unread), [true, false, false, false])
      await see(dora, '2000-01-01T00:00:00.000Z'); assert.equal(await count(dora), 1)
      await see(dora, '2999-01-01T00:00:00.000Z'); assert.equal(await count(dora), 0)
      await send(eva, `/posts/${id}/comments`, { text: 'Otro' })
      assert.equal(await count(dora), 1)
      assert.equal((await send(dora, `/posts/${id}`, undefined, 'GET')).post.comments.at(-1).text, 'Otro')

      // Archivar: cambia de lista, solo para su cuenta, y se puede devolver
      const archive = (who, key, on = true) => request(`/account/notifications/${encodeURIComponent(key)}/archived`, { method: 'PUT', cookie: who.cookie, body: { archived: on } })
      const key = first[1].id
      assert.equal((await archive({}, key)).status, 401); assert.equal((await archive(eva, key)).status, 404); assert.equal((await archive(dora, key, 'sí')).status, 400)
      for (const bad of ['x', 'comment:nada', 'users:x', 'constructor:x']) assert.equal((await archive(dora, bad)).status, 404)
      assert.equal((await archive(dora, key)).status, 200); assert.equal((await archive(dora, key)).status, 200)
      assert(!(await list(dora)).notifications.some(n => n.id === key))
      assert.deepEqual((await list(dora, '?box=archived')).notifications.map(n => n.id), [key]); assert.equal((await list(eva, '?box=archived')).notifications.length, 0)
      assert.equal((await archive(dora, key, false)).status, 200)
      assert((await list(dora)).notifications.some(n => n.id === key)); assert.equal((await list(dora, '?box=archived')).notifications.length, 0)
      assert.equal((await request('/account/notifications?box=otra', { cookie: dora.cookie })).status, 400)

      // Lo oculto, lo borrado y los proyectos borrados no salen
      await send(dora, `/results/${result.id}/hidden`, { hidden: true }, 'PUT')
      assert(!(await list(dora)).notifications.some(n => n.type === 'result'))
      await send(eva, `/questions/${question.id}`, {}, 'DELETE')
      assert.deepEqual((await list(dora)).notifications.map(n => n.type), ['comment', 'comment']); assert.equal((await list(eva)).notifications.length, 0)
      const another = (await send(eva, `/posts/${id}/questions`, { text: 'Otra' })).question
      await send(dora, `/questions/${another.id}/answers`, { text: 'Sí' })
      assert.equal(await count(eva), 1)
      await send(dora, `/posts/${id}`, {}, 'DELETE')
      assert.equal((await list(dora)).notifications.length, 0); assert.equal(await count(dora), 0); assert.equal(await count(eva), 0); assert.equal((await list(eva)).notifications.length, 0)
      assert.equal((await request(`/posts/${id}`, { cookie: eva.cookie })).status, 404)
      await send(dora, `/posts/${id}/restore`, {})
      assert.equal(await count(eva), 1)

      // Páginas mezclando tipos con la misma fecha: sin saltos ni repetidos
      const when = i => new Date(5000 + Math.floor(i / 9))
      await scoped.collection('comments').insertMany(Array.from({ length: 25 }, (_, i) => ({ _id: `nc${String(i).padStart(2, '0')}`, postId: id, authorId: eva.id, text: 'c', createdAt: when(i) })))
      await scoped.collection('questions').insertMany(Array.from({ length: 25 }, (_, i) => ({ _id: `nq${String(i).padStart(2, '0')}`, postId: id, ownerId: dora.id, authorId: eva.id, text: 'q', step: null, resolved: false, answerCount: 1, news: [], activityAt: when(i), createdAt: when(i) })))
      await scoped.collection('answers').insertMany(Array.from({ length: 25 }, (_, i) => ({ _id: `na${String(i).padStart(2, '0')}`, questionId: `nq${String(i).padStart(2, '0')}`, authorId: eva.id, text: 'a', createdAt: when(i) })))
      const all = []
      let next = ''
      do { const data = await list(dora, next && `?before=${next}`); all.push(...data.notifications); next = data.next } while (next)
      assert.equal(all.length, 75 + 3); assert.equal(new Set(all.map(n => n.id)).size, all.length)
      assert(all.every((n, i) => !i || n.createdAt <= all[i - 1].createdAt))
      for (const bad of ['x', '1_like:a', '1_comment:', '1_comment:{"$gt":""}']) assert.equal((await request(`/account/notifications?before=${encodeURIComponent(bad)}`, { cookie: dora.cookie })).status, 400)
      await send(dora, `/posts/${id}`, {}, 'DELETE')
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
