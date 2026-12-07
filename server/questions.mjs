import { randomUUID } from 'node:crypto'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { patternLimits } from '../shared/pattern.mjs'
import { questionLimits as max } from '../shared/questions.mjs'
import { youtubeId } from '../shared/youtube.mjs'

// Dudas sobre un proyecto: las lee y responde cualquiera. Del proyecto se guarda quién lo publicó, que no cambia;
// su nombre se lee siempre del original. Si se borra, sus dudas dejan de verse hasta que se restaure.
const PAGE = 10
const HOUR = 3600000
// Además de los espacios, caracteres que no se ven: un texto solo con ellos parecería vacío
const visible = value => value.replace(/[\s\p{Cc}\p{Cf}ᅟᅠ⠀ㅤﾠ]/gu, '') !== ''
const body = (limit, empty) => z.string(empty).trim().max(limit, `El texto no puede superar ${limit} caracteres.`).refine(visible, empty)
// Enlace opcional a un vídeo de YouTube; se guarda siempre con la misma forma
const video = z.string().trim().max(2048).refine(value => !value || !!youtubeId(value), 'Introduce un enlace válido a un vídeo de YouTube.')
  .transform(value => value ? `https://www.youtube.com/watch?v=${youtubeId(value)}` : '').default('')
const newQuestion = z.object({
  text: body(max.question, 'Escribe tu duda.'),
  youtubeUrl: video,
  // Posición del paso y su texto: si no coinciden con el patrón guardado, es que ha cambiado
  step: z.object({ section: z.number().int().min(0), step: z.number().int().min(0), text: z.string().max(patternLimits.step) }).nullable().default(null),
})
const cursor = z.string().regex(/^\d{1,15}_[\w:.-]{1,80}$/, 'Solicitud no válida.').optional()

export function registerQuestions(app, { questions, answers, posts, users, auth, publicUser, publicFields, fail, questionLimit, answerLimit }) {
  const perAccount = (limit, error) => rateLimit({ windowMs: HOUR, limit, keyGenerator: req => req.user._id, skipFailedRequests: true, standardHeaders: 'draft-8', legacyHeaders: false, message: { error } })
  const people = async ids => new Map((await users.find({ _id: { $in: [...new Set(ids)] } }, { projection: publicFields }).toArray()).map(u => [u._id, publicUser(u)]))
  /** Las cuentas anteriores a las dudas no tienen la preferencia: las aceptan */
  const accepting = async id => (await users.findOne({ _id: id }, { projection: { acceptsQuestions: 1 } }))?.acceptsQuestions !== false
  async function visibleProject(id, fields = {}) {
    const project = await posts.findOne({ _id: id, deleted: false }, { projection: { name: 1, authorId: 1, ...fields } })
    if (!project) throw fail(404, 'La publicación no está disponible.')
    return project
  }
  /** Duda cuyo proyecto se puede ver */
  async function visibleQuestion(id) {
    const question = await questions.findOne({ _id: id })
    const project = question && await posts.findOne({ _id: question.postId, deleted: false }, { projection: { name: 1 } })
    if (!project) throw fail(404, 'Esta duda ya no está disponible.')
    return { ...question, project: [project] }
  }
  async function serialize(list, viewer) {
    const authors = await people(list.flatMap(q => [q.authorId, q.ownerId]))
    return list.map(q => ({
      id: q._id, text: q.text, youtubeUrl: q.youtubeUrl ?? '', step: q.step, resolved: q.resolved, answers: q.answerCount, createdAt: q.createdAt, activityAt: q.activityAt, author: authors.get(q.authorId),
      unread: q.news.includes(viewer._id),
      project: { id: q.postId, name: q.project[0].name, author: authors.get(q.ownerId) },
    }))
  }
  async function serializeAnswers(list) {
    const authors = await people(list.map(a => a.authorId))
    return list.map(a => ({ id: a._id, text: a.text, youtubeUrl: a.youtubeUrl ?? '', createdAt: a.createdAt, author: authors.get(a.authorId) }))
  }
  // Solo el nombre y si está borrado: la publicación lleva dentro la foto y los adjuntos
  const withProject = [
    { $lookup: { from: posts.collectionName, localField: 'postId', foreignField: '_id', pipeline: [{ $project: { name: 1, deleted: 1 } }], as: 'project' } },
    { $match: { 'project.deleted': false } },
  ]
  /** Página por fecha e id, no por posición: así no se salta ni repite nada si entretanto cambia la lista */
  async function page(filter, date, req) {
    const after = cursor.parse(req.query.before)
    const [, ms, id] = after?.match(/^(\d+)_(.+)$/) ?? []
    const before = after ? { $or: [{ [date]: { $lt: new Date(+ms) } }, { [date]: new Date(+ms), _id: { $lt: id } }] } : {}
    const found = await questions.aggregate([{ $match: { $and: [filter, before] } }, { $sort: { [date]: -1, _id: -1 } }, ...withProject, { $limit: PAGE + 1 }]).toArray()
    const list = found.slice(0, PAGE)
    const last = list.at(-1)
    return { questions: await serialize(list, req.user), next: found.length > PAGE ? `${last[date].getTime()}_${last._id}` : null }
  }

  app.get('/api/posts/:id/questions', auth, async (req, res) => {
    const project = await visibleProject(req.params.id)
    const filter = { postId: project._id }
    res.json({ ...await page(filter, 'createdAt', req), total: await questions.countDocuments(filter), accepts: await accepting(project.authorId) })
  })
  app.post('/api/posts/:id/questions', auth, perAccount(questionLimit, 'Has preguntado muchas veces seguidas. Espera un rato para volver a preguntar.'), async (req, res) => {
    const { text, youtubeUrl, step } = newQuestion.parse(req.body)
    const project = await visibleProject(req.params.id, { pattern: 1 })
    if (project.authorId === req.user._id) throw fail(400, 'Este proyecto es tuyo: aquí preguntan otras personas.')
    if (!await accepting(project.authorId)) throw fail(403, 'Quien publicó este proyecto no acepta dudas ahora.')
    const sections = project.pattern?.sections ?? []
    if (step && sections[step.section]?.steps[step.step] !== step.text) throw fail(409, 'El patrón ha cambiado y ese paso ya no está. Elige «Sin indicar» o recarga la página.')
    const now = new Date()
    const question = {
      _id: randomUUID(), postId: project._id, ownerId: project.authorId, authorId: req.user._id, text, ...(youtubeUrl && { youtubeUrl }),
      // Copia del paso: la duda se entiende aunque después se edite el patrón
      step: step && { section: sections[step.section].title || (sections.length > 1 ? `Parte ${step.section + 1}` : ''), number: step.step + 1, text: step.text },
      resolved: false, answerCount: 0, news: [project.authorId], activityAt: now, createdAt: now,
    }
    await questions.insertOne(question)
    res.status(201).json({ question: (await serialize([{ ...question, project: [project] }], req.user))[0] })
  })
  app.get('/api/questions/:id', auth, async (req, res) => {
    const question = await visibleQuestion(req.params.id)
    const list = await answers.find({ questionId: question._id }).sort({ createdAt: 1, _id: 1 }).limit(max.answers).toArray()
    res.json({ question: (await serialize([question], req.user))[0], answers: await serializeAnswers(list), accepts: await accepting(question.ownerId) })
  })
  app.delete('/api/questions/:id', auth, async (req, res) => {
    const removed = await questions.deleteOne({ _id: req.params.id, $or: [{ authorId: req.user._id }, { ownerId: req.user._id }] })
    if (!removed.deletedCount) throw fail(404, 'No puedes borrar esta duda.')
    await answers.deleteMany({ questionId: req.params.id })
    res.json({ ok: true })
  })
  app.post('/api/questions/:id/answers', auth, perAccount(answerLimit, 'Has respondido muchas veces seguidas. Espera un rato para volver a responder.'), async (req, res) => {
    const { text, youtubeUrl } = z.object({ text: body(max.answer, 'Escribe tu respuesta.'), youtubeUrl: video }).parse(req.body)
    const question = await visibleQuestion(req.params.id)
    if (!await accepting(question.ownerId)) throw fail(403, 'Quien publicó este proyecto no acepta dudas ahora.')
    const now = new Date()
    // Novedad para quien preguntó y quien publicó el proyecto, salvo para quien responde
    const news = [question.authorId, question.ownerId].filter(id => id !== req.user._id)
    const counted = await questions.updateOne({ _id: question._id, answerCount: { $lt: max.answers } }, { $inc: { answerCount: 1 }, $set: { activityAt: now }, $addToSet: { news: { $each: news } } })
    if (!counted.matchedCount) throw fail(409, 'Esta duda ya no admite más respuestas.')
    const answer = { _id: randomUUID(), questionId: question._id, authorId: req.user._id, text, ...(youtubeUrl && { youtubeUrl }), createdAt: now }
    try { await answers.insertOne(answer) }
    catch (error) { await questions.updateOne({ _id: question._id }, { $inc: { answerCount: -1 } }); throw error }
    res.status(201).json({ answer: (await serializeAnswers([answer]))[0] })
  })
  app.put('/api/questions/:id/resolved', auth, async (req, res) => {
    const { resolved } = z.object({ resolved: z.boolean() }).parse(req.body)
    const question = await visibleQuestion(req.params.id)
    if (question.authorId !== req.user._id) throw fail(404, 'Solo quien preguntó puede hacer esto.')
    await questions.updateOne({ _id: question._id, authorId: req.user._id }, { $set: { resolved } })
    res.json({ ok: true })
  })
  app.put('/api/questions/:id/seen', auth, async (req, res) => {
    // Solo hasta lo que se ha visto: una respuesta que llegue entretanto sigue siendo novedad
    const { until } = z.object({ until: z.iso.datetime('Solicitud no válida.') }).parse(req.body)
    await questions.updateOne({ _id: req.params.id, activityAt: { $lte: new Date(until) } }, { $pull: { news: req.user._id } })
    res.json({ ok: true })
  })
  app.delete('/api/answers/:id', auth, async (req, res) => {
    const answer = await answers.findOne({ _id: req.params.id })
    const question = answer && await questions.findOne({ _id: answer.questionId }, { projection: { ownerId: 1 } })
    if (!question || ![answer.authorId, question.ownerId].includes(req.user._id)) throw fail(404, 'No puedes borrar esta respuesta.')
    const removed = await answers.deleteOne({ _id: answer._id })
    if (removed.deletedCount) await questions.updateOne({ _id: question._id }, { $inc: { answerCount: -1 } })
    res.json({ ok: true })
  })
  app.get('/api/account/questions', auth, async (req, res) => {
    const { box } = z.object({ box: z.enum(['received', 'asked'], 'Solicitud no válida.') }).parse(req.query)
    res.json(await page(box === 'received' ? { ownerId: req.user._id } : { authorId: req.user._id }, 'activityAt', req))
  })
  app.get('/api/account/questions/news', auth, async (req, res) => {
    const found = await questions.aggregate([{ $match: { news: req.user._id } }, ...withProject, { $project: { ownerId: 1 } }]).toArray()
    const received = found.filter(q => q.ownerId === req.user._id).length
    res.json({ received, asked: found.length - received })
  })
}
