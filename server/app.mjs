import express from 'express'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'
import { randomBytes, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { hashPassword, verifyPassword, tokenHash } from './security.mjs'
import { attachmentSchema, prepareAttachments } from './attachments.mjs'
import { decodeImage, image, sendImage } from './images.mjs'
import { patternSchema } from './pattern.mjs'
import { registerNotifications } from './notifications.mjs'
import { registerQuestions } from './questions.mjs'
import { registerResults } from './results.mjs'
import { registerVideos, videoId } from './videos.mjs'
import { youtubeId } from '../shared/youtube.mjs'

z.config(z.locales.es())

const DAY = 86400000
const cookieName = 'yarnon_session'
const password = z.string().min(8, 'Usa al menos 8 caracteres.').max(128, 'La contraseña es demasiado larga.').refine(value => value.trim() !== '', 'La contraseña no puede tener solo espacios.')
const email = z.string().trim().toLowerCase().email('Escribe un correo válido.').max(254)
const username = z.string().trim().toLowerCase().transform(s => s.replace(/^@/, '')).pipe(z.string().regex(/^[a-z0-9_]{3,30}$/, 'El usuario debe tener de 3 a 30 letras, números o guiones bajos.'))
const name = z.string().trim().min(1, 'Escribe tu nombre.').max(60)
// Sin valores por defecto: al editar, lo que no se envía no cambia
const profileFields = z.object({
  name, username, bio: z.string().trim().max(240), level: z.enum(['', 'Principiante', 'Intermedio', 'Avanzado']),
  avatar: z.union([image, z.literal('/default-avatar.svg')], 'Selecciona una imagen válida.'),
  acceptsQuestions: z.boolean(),
}).partial()
const postFields = z.object({
  youtubeUrl: z.string().trim().max(2048).refine(value => !value || !!youtubeId(value), 'Introduce un enlace válido a un vídeo de YouTube.').transform(value => value ? `https://www.youtube.com/watch?v=${youtubeId(value)}` : '').optional(),
  attachments: attachmentSchema.optional(),
  // Vídeo ya subido (`/api/videos`); `null` lo quita
  videoId: videoId.nullable().optional(),
  pattern: patternSchema.optional(),
  name: z.string().trim().min(1, 'Escribe el nombre del proyecto.').max(120),
  description: z.string().trim().max(5000), image,
  files: z.array(z.string().max(255)).max(10),
  level: z.string().max(40), material: z.string().max(40),
  thickness: z.string().max(40), needle: z.string().max(40),
})
const newPost = postFields.extend({
  description: postFields.shape.description.default(''), files: postFields.shape.files.default([]),
  level: postFields.shape.level.default(''), material: postFields.shape.material.default(''),
  thickness: postFields.shape.thickness.default(''), needle: postFields.shape.needle.default(''),
})
const postEdit = postFields.partial()
// Datos públicos de una cuenta. La foto no se lee entera: solo si es propia, y se sirve aparte con su versión
const publicFields = {
  username: 1, name: 1, bio: 1, level: 1, avatarAt: 1,
  avatar: { $cond: [{ $eq: [{ $substrCP: ['$avatar', 0, 5] }, 'data:'] }, 'data:', '$avatar'] },
}
const avatarUrl = u => u.avatar?.startsWith('data:') ? `/api/users/${u._id}/avatar?v=${u.avatarAt?.getTime() ?? 0}` : u.avatar
const publicUser = u => ({ id: u._id, username: `@${u.username}`, name: u.name, avatar: avatarUrl(u), bio: u.bio, level: u.level })
// Sin la preferencia (cuentas anteriores a las dudas), se aceptan
const privateUser = u => ({ ...publicUser(u), email: u.email, acceptsQuestions: u.acceptsQuestions !== false })
// `expose`: el mensaje es nuestro y se puede mostrar
const fail = (status, message) => Object.assign(new Error(message), { status, expose: 'yarnon' })
const noChanges = data => { if (!Object.keys(data).length) throw fail(400, 'No hay cambios que guardar.') }
/** Token de la cookie, solo si tiene el formato que emite el servidor */
const sessionToken = req => {
  const token = req.cookies[cookieName]
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token) ? token : null
}

export async function createApp(db, { production = false, origins = ['http://localhost:5173', 'http://127.0.0.1:5173'], authLimit = 20, questionLimit = 20, answerLimit = 60, trustProxy = 0 } = {}) {
  const users = db.collection('users')
  const sessions = db.collection('sessions')
  const posts = db.collection('posts')
  const comments = db.collection('comments')
  const interactions = db.collection('interactions')
  const results = db.collection('results')
  const questions = db.collection('questions')
  const answers = db.collection('answers')
  const archived = db.collection('archived')
  const videos = db.collection('videos')
  const videoChunks = db.collection('videoChunks')
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }), users.createIndex({ username: 1 }, { unique: true }),
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }), sessions.createIndex({ userId: 1 }),
    posts.createIndex({ authorId: 1, createdAt: -1 }), comments.createIndex({ postId: 1, createdAt: 1 }),
    interactions.createIndex({ userId: 1, postId: 1 }, { unique: true }),
    results.createIndex({ postId: 1, authorId: 1 }, { unique: true }), results.createIndex({ postId: 1, createdAt: -1 }), results.createIndex({ authorId: 1, createdAt: -1 }),
    questions.createIndex({ postId: 1, createdAt: -1, _id: -1 }), questions.createIndex({ ownerId: 1, activityAt: -1, _id: -1 }), questions.createIndex({ authorId: 1, activityAt: -1, _id: -1 }), questions.createIndex({ news: 1 }),
    answers.createIndex({ questionId: 1, createdAt: 1 }), archived.createIndex({ userId: 1 }),
    videos.createIndex({ authorId: 1, postId: 1, createdAt: 1 }), videoChunks.createIndex({ videoId: 1, n: 1 }),
  ])
  const dummyHash = await hashPassword(randomBytes(32).toString('hex'))
  const app = express()
  app.disable('x-powered-by')
  // Detrás de un proxy, los límites deben contar la IP de cada cliente y no la del proxy
  if (trustProxy) app.set('trust proxy', trustProxy)
  app.use(helmet({ contentSecurityPolicy: { directives: { frameSrc: ["https://www.youtube-nocookie.com"], mediaSrc: ["'self'", 'blob:'], imgSrc: ["'self'", 'data:', 'blob:'], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], fontSrc: ["'self'", 'https://fonts.gstatic.com'], upgradeInsecureRequests: production ? [] : null } }, strictTransportSecurity: production ? undefined : false }))
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.get('X-Yarnon-Request') !== '1' || (req.get('Origin') && !origins.includes(req.get('Origin')))) return next(fail(403, 'Origen de solicitud no permitido.'))
      // El vídeo se sube tal cual; su tipo lo comprueba su ruta
      if (!req.is('application/json') && !(req.method === 'POST' && req.path === '/videos')) return next(fail(415, 'Se requiere una solicitud JSON.'))
    }
    next()
  })
  // Las fotos de resultados y perfiles se piden una a una, y los vídeos por trozos: límite propio para no agotar el general al ver una galería
  app.use(['/api/results/:id/image', '/api/users/:id/avatar', '/api/posts/:id/video'], rateLimit({ windowMs: 60000, limit: 900, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Demasiadas solicitudes. Espera un minuto.' } }))
  app.use('/api', rateLimit({ windowMs: 60000, limit: 180, skip: req => ['GET', 'HEAD'].includes(req.method) && /^\/(results\/[^/]+\/image|users\/[^/]+\/avatar|posts\/[^/]+\/video)$/.test(req.path), standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Demasiadas solicitudes. Espera un minuto.' } }))
  app.use(express.json({ limit: '16mb' }))
  app.use(cookieParser())
  const authLimiter = rateLimit({ windowMs: 15 * 60000, limit: authLimit, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Demasiados intentos. Vuelve a probar en 15 minutos.' } })
  const cookieOptions = { httpOnly: true, secure: production, sameSite: 'lax', path: '/api', maxAge: 7 * DAY }
  const revokeCookie = res => res.clearCookie(cookieName, { httpOnly: true, secure: production, sameSite: 'lax', path: '/api' })
  async function newSession(req, res, user) {
    const previous = sessionToken(req)
    if (previous) await sessions.deleteOne({ _id: tokenHash(previous) })
    const token = randomBytes(32).toString('hex')
    await sessions.insertOne({ _id: tokenHash(token), userId: user._id, version: user.authVersion, expiresAt: new Date(Date.now() + 7 * DAY) })
    res.cookie(cookieName, token, cookieOptions)
  }
  app.use('/api', async (req, res, next) => {
    const token = sessionToken(req)
    if (token) {
      const session = await sessions.findOne({ _id: tokenHash(token), expiresAt: { $gt: new Date() } })
      if (session) req.user = await users.findOne({ _id: session.userId, authVersion: session.version })
    }
    next()
  })
  // Dos pestañas, dos cuentas: la cookie es común, así que la que muestra otra cuenta no debe leer ni escribir con esta
  app.use('/api', (req, res, next) => {
    const expected = req.get('X-Yarnon-User')
    const entering = ['/auth/me', '/auth/login', '/auth/register'].includes(req.path)
    if (expected && req.user && expected !== req.user._id && !entering) return next(Object.assign(fail(409, 'Has entrado con otra cuenta en este navegador.'), { reason: 'ACCOUNT_CHANGED' }))
    next()
  })
  const auth = (req, res, next) => req.user ? next() : next(fail(401, 'Tu sesión ha caducado. Inicia sesión de nuevo.'))
  app.get('/api/health', (req, res) => res.json({ ok: true }))
  app.get('/api/auth/me', (req, res) => res.json({ user: req.user ? privateUser(req.user) : null }))
  app.post('/api/auth/register', authLimiter, async (req, res) => {
    const data = z.object({ email, password, name, username }).parse(req.body)
    const user = { _id: randomUUID(), email: data.email, username: data.username, name: data.name, avatar: '/default-avatar.svg', bio: '', level: '', authVersion: 0, passwordHash: await hashPassword(data.password), createdAt: new Date() }
    await users.insertOne(user)
    await newSession(req, res, user)
    res.status(201).json({ user: privateUser(user) })
  })
  app.post('/api/auth/login', authLimiter, async (req, res) => {
    const data = z.object({ email, password: z.string().min(1).max(128, 'Correo o contraseña incorrectos.') }).parse(req.body)
    const user = await users.findOne({ email: data.email })
    const valid = await verifyPassword(data.password, user?.passwordHash ?? dummyHash)
    if (!user || !valid) throw fail(401, 'Correo o contraseña incorrectos.')
    await newSession(req, res, user)
    res.json({ user: privateUser(user) })
  })
  app.post('/api/auth/logout', async (req, res) => {
    const token = sessionToken(req)
    if (token) await sessions.deleteOne({ _id: tokenHash(token) })
    revokeCookie(res)
    res.json({ ok: true })
  })
  app.patch('/api/account/profile', auth, async (req, res) => {
    const data = profileFields.parse(req.body)
    noChanges(data)
    if (data.avatar) data.avatarAt = new Date()
    const user = await users.findOneAndUpdate({ _id: req.user._id }, { $set: data }, { returnDocument: 'after' })
    res.json({ user: privateUser(user) })
  })
  app.post('/api/account/password', authLimiter, auth, async (req, res) => {
    const data = z.object({ currentPassword: z.string().min(1).max(128), newPassword: password }).parse(req.body)
    if (!await verifyPassword(data.currentPassword, req.user.passwordHash)) throw fail(400, 'La contraseña actual no es correcta.')
    if (data.currentPassword === data.newPassword) throw fail(400, 'Elige una contraseña diferente de la actual.')
    const user = await users.findOneAndUpdate({ _id: req.user._id, authVersion: req.user.authVersion }, { $set: { passwordHash: await hashPassword(data.newPassword) }, $inc: { authVersion: 1 } }, { returnDocument: 'after' })
    if (!user) throw fail(409, 'La cuenta ha cambiado. Inicia sesión de nuevo.')
    await sessions.deleteMany({ userId: user._id })
    await newSession(req, res, user)
    res.json({ ok: true })
  })
  app.get('/api/users/:id/avatar', auth, async (req, res) => {
    const user = await users.findOne({ _id: req.params.id }, { projection: { avatar: 1 } })
    if (!user?.avatar?.startsWith('data:image/')) throw fail(404, 'Esta foto ya no está disponible.')
    const { mime, data } = decodeImage(user.avatar)
    sendImage(res, mime, Buffer.from(data.buffer))
  })
  const media = registerVideos(app, { videos, videoChunks, posts, auth, fail })
  async function visiblePost(id, projection = {}) {
    const post = await posts.findOne({ _id: id, deleted: false }, { projection })
    if (!post) throw fail(404, 'La publicación no está disponible.')
    return post
  }
  async function serialize(list) {
    const notes = await comments.find({ postId: { $in: list.map(p => p._id) } }).sort({ createdAt: 1 }).toArray()
    const ids = [...new Set([...list.map(p => p.authorId), ...notes.map(c => c.authorId)])]
    const authors = new Map((await users.find({ _id: { $in: ids } }, { projection: publicFields }).toArray()).map(u => [u._id, publicUser(u)]))
    return list.map(p => ({ id: p._id, createdAt: p.createdAt, name: p.name, title: p.name, description: p.description, image: p.image, video: p.video ? { url: `/api/posts/${p._id}/video?v=${p.video.id}` } : null, files: p.files, youtubeUrl: p.youtubeUrl ?? '', attachments: (p.attachments ?? []).map(({ data, ...file }) => file), level: p.level, material: p.material, thickness: p.thickness, needle: p.needle, pattern: p.pattern, author: authors.get(p.authorId), comments: notes.filter(c => c.postId === p._id).map(c => ({ id: c._id, createdAt: c.createdAt, text: c.text, author: authors.get(c.authorId) })) }))
  }
  app.get('/api/state', auth, async (req, res) => {
    const list = await posts.find({ deleted: false }, { projection: { 'attachments.data': 0 } }).sort({ createdAt: -1 }).toArray()
    const mine = await interactions.find({ userId: req.user._id }).sort({ updatedAt: -1 }).toArray()
    const visible = new Set(list.map(p => p._id))
    // Por cuándo se guardó: ver un proyecto no debe cambiar el orden. Los antiguos solo tienen updatedAt
    const saved = mine.filter(i => i.saved && visible.has(i.postId)).sort((a, b) => (b.savedAt ?? b.updatedAt) - (a.savedAt ?? a.updatedAt)).map(i => i.postId)
    const recents = mine.filter(i => i.viewedAt && visible.has(i.postId)).sort((a, b) => b.viewedAt - a.viewedAt).slice(0, 8).map(i => i.postId)
    res.json({ posts: await serialize(list), saved, recents })
  })
  app.post('/api/posts', auth, async (req, res) => {
    const { videoId: video, ...data } = newPost.parse(req.body)
    const id = randomUUID()
    const post = { ...data, ...(video && { video: await media.claim(video, req.user._id, id) }), attachments: prepareAttachments(data.attachments ?? []), _id: id, authorId: req.user._id, deleted: false, createdAt: new Date() }
    await posts.insertOne(post)
    res.status(201).json({ post: (await serialize([post]))[0] })
  })
  app.get('/api/posts/:id', auth, async (req, res) => {
    res.json({ post: (await serialize([await visiblePost(req.params.id, { 'attachments.data': 0 })]))[0] })
  })
  app.patch('/api/posts/:id', auth, async (req, res) => {
    const { videoId: video, ...data } = postEdit.parse(req.body)
    noChanges({ ...data, ...(video !== undefined && { video }) })
    const current = data.attachments !== undefined || video !== undefined ? await posts.findOne({ _id: req.params.id, authorId: req.user._id, deleted: false }, { projection: { attachments: 1, video: 1 } }) : null
    if ((data.attachments !== undefined || video !== undefined) && !current) throw fail(404, 'No puedes editar esta publicación.')
    if (data.attachments !== undefined) data.attachments = prepareAttachments(data.attachments, current.attachments ?? [])
    if (video !== undefined) data.video = !video ? null : video === current.video?.id ? current.video : await media.claim(video, req.user._id, current._id)
    const post = await posts.findOneAndUpdate({ _id: req.params.id, authorId: req.user._id, deleted: false }, { $set: data }, { returnDocument: 'after' })
    if (!post) throw fail(404, 'No puedes editar esta publicación.')
    if (video !== undefined) await media.release(current.video, data.video)
    res.json({ post: (await serialize([post]))[0] })
  })
  app.delete('/api/posts/:id', auth, async (req, res) => {
    const result = await posts.updateOne({ _id: req.params.id, authorId: req.user._id, deleted: false }, { $set: { deleted: true, deletedAt: new Date() } })
    if (!result.matchedCount) throw fail(404, 'No puedes eliminar esta publicación.')
    res.json({ ok: true })
  })
  app.get('/api/posts/:id/attachments/:fileId', auth, async (req, res) => {
    const post = await visiblePost(req.params.id)
    const file = post.attachments?.find(file => file.id === req.params.fileId)
    if (!file) throw fail(404, 'El patrón ya no está disponible.')
    res.attachment(file.name)
    res.type(file.mime)
    res.set('X-Content-Type-Options', 'nosniff')
    res.send(Buffer.from(file.data.buffer))
  })
  app.post('/api/posts/:id/restore', auth, async (req, res) => {
    const post = await posts.findOneAndUpdate({ _id: req.params.id, authorId: req.user._id, deleted: true }, { $set: { deleted: false }, $unset: { deletedAt: '' } }, { returnDocument: 'after' })
    if (!post) throw fail(404, 'No puedes restaurar esta publicación.')
    res.json({ post: (await serialize([post]))[0] })
  })
  app.put('/api/posts/:id/interaction', auth, async (req, res) => {
    const data = z.object({ saved: z.boolean().optional(), viewed: z.boolean().optional() }).parse(req.body)
    await visiblePost(req.params.id)
    const { viewed, ...flags } = data
    await interactions.updateOne({ userId: req.user._id, postId: req.params.id }, { $set: { ...flags, ...(flags.saved !== undefined ? { updatedAt: new Date() } : {}), ...(flags.saved ? { savedAt: new Date() } : {}), ...(viewed ? { viewedAt: new Date() } : {}) } }, { upsert: true })
    res.json({ ok: true })
  })
  app.post('/api/posts/:id/comments', auth, async (req, res) => {
    const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(req.body)
    await visiblePost(req.params.id)
    const comment = { _id: randomUUID(), postId: req.params.id, authorId: req.user._id, text, createdAt: new Date() }
    await comments.insertOne(comment)
    res.status(201).json({ comment: { id: comment._id, createdAt: comment.createdAt, text, author: publicUser(req.user) } })
  })
  registerResults(app, { results, posts, users, auth, publicUser, publicFields, fail })
  registerQuestions(app, { questions, answers, posts, users, auth, publicUser, publicFields, fail, questionLimit, answerLimit })
  registerNotifications(app, { comments, results, questions, answers, archived, posts, users, auth, publicUser, publicFields, fail })
  app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }))
  app.use((error, req, res, next) => {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues[0]?.message ?? 'Datos no válidos.' })
    if (error.code === 11000) return res.status(409).json({ error: 'Ese correo o nombre de usuario ya está registrado.' })
    if (error.type === 'entity.too.large') return res.status(413).json({ error: req.path === '/api/videos' ? 'El vídeo es demasiado grande. Elige uno de hasta 30 MB.' : 'Los datos son demasiado grandes. Reduce el tamaño de las imágenes o los archivos.' })
    if (error instanceof SyntaxError) return res.status(400).json({ error: 'Solicitud no válida.' })
    if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: error.expose === 'yarnon' ? error.message : 'Solicitud no válida.', ...(error.reason ? { reason: error.reason } : {}) })
    // Nunca registrar errores de conexión completos ni cuerpos con contraseñas.
    console.error('Error interno de la API.', error.name)
    res.status(500).json({ error: 'No se pudo completar la operación. Vuelve a intentarlo.' })
  })
  return app
}
