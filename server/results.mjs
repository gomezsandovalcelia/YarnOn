import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { decodeImage, image, sendImage } from './images.mjs'

// Resultados: la foto de cómo le ha quedado a alguien el proyecto de otra persona.
// Del proyecto solo se copia el nombre; título, descripción y autoría se leen siempre del original.
const PAGE = 24
const note = z.string().trim().max(500, 'La nota no puede superar 500 caracteres.')
const pageSchema = z.object({ offset: z.coerce.number().int().min(0).max(100000).default(0) })

const photo = url => ({ image: decodeImage(url), imageAt: new Date() })

export function registerResults(app, { results, posts, users, auth, publicUser, publicFields, fail }) {
  async function serialize(list, viewer) {
    const projects = new Map((await posts.find({ _id: { $in: list.map(r => r.postId) } }, { projection: { name: 1, description: 1, authorId: 1, deleted: 1 } }).toArray()).map(p => [p._id, p]))
    const ids = [...new Set(list.flatMap(r => [r.authorId, projects.get(r.postId)?.authorId]).filter(Boolean))]
    const people = new Map((await users.find({ _id: { $in: ids } }, { projection: publicFields }).toArray()).map(u => [u._id, publicUser(u)]))
    return list.map(r => {
      const project = projects.get(r.postId)
      const available = !!project && !project.deleted
      return {
        id: r._id, note: r.note, createdAt: r.createdAt, image: `/api/results/${r._id}/image?v=${r.imageAt.getTime()}`, author: people.get(r.authorId),
        // Si está oculto solo lo saben quien lo hizo y quien publicó el proyecto
        hidden: r.hidden && [r.authorId, project?.authorId].includes(viewer._id),
        project: available
          ? { id: project._id, name: project.name, description: project.description, author: people.get(project.authorId), available }
          : { id: r.postId, name: project?.name ?? r.projectName, description: '', available },
      }
    })
  }
  /** Página de resultados, siempre sin las fotos: se piden aparte, una a una */
  async function page(filter, req) {
    const { offset } = pageSchema.parse(req.query)
    const found = await results.find(filter, { projection: { image: 0 } }).sort({ createdAt: -1, _id: 1 }).skip(offset).limit(PAGE + 1).toArray()
    return { results: await serialize(found.slice(0, PAGE), req.user), more: found.length > PAGE }
  }
  async function visibleProject(id) {
    const project = await posts.findOne({ _id: id, deleted: false }, { projection: { name: 1, authorId: 1 } })
    if (!project) throw fail(404, 'La publicación no está disponible.')
    return project
  }

  app.get('/api/users/:id', auth, async (req, res) => {
    const user = await users.findOne({ _id: req.params.id }, { projection: publicFields })
    if (!user) throw fail(404, 'Este perfil no está disponible.')
    res.json({ user: publicUser(user) })
  })
  app.get('/api/users/:id/results', auth, async (req, res) => {
    const filter = { authorId: req.params.id, deleted: false }
    res.json({ ...await page(filter, req), total: await results.countDocuments(filter) })
  })
  app.get('/api/posts/:id/results', auth, async (req, res) => {
    const project = await visibleProject(req.params.id)
    const all = { postId: project._id, deleted: false }
    const visible = { ...all, hidden: false }
    const mine = await results.findOne({ ...all, authorId: req.user._id }, { projection: { image: 0 } })
    res.json({
      // Quien publicó el proyecto ve también las fotos que ha quitado, para poder recuperarlas
      ...await page(project.authorId === req.user._id ? all : visible, req),
      total: await results.countDocuments(visible),
      mine: mine ? (await serialize([mine], req.user))[0] : null,
    })
  })
  app.post('/api/posts/:id/results', auth, async (req, res) => {
    const data = z.object({ image, note: note.default('') }).parse(req.body)
    const project = await visibleProject(req.params.id)
    if (project.authorId === req.user._id) throw fail(400, 'Este proyecto es tuyo: aquí comparten su foto otras personas.')
    const values = { ...photo(data.image), note: data.note, projectName: project.name, deleted: false, createdAt: new Date() }
    // Si la quitaron de la galería y después se borró, vuelve a subirse todavía oculta
    let result = await results.findOneAndUpdate({ postId: project._id, authorId: req.user._id, deleted: true }, { $set: values }, { returnDocument: 'after' })
    if (!result) {
      result = { ...values, _id: randomUUID(), postId: project._id, authorId: req.user._id, hidden: false }
      try { await results.insertOne(result) }
      catch (error) { throw error.code === 11000 ? fail(409, 'Ya has compartido tu foto de este proyecto. Puedes editarla.') : error }
    }
    res.status(201).json({ result: (await serialize([result], req.user))[0] })
  })
  app.get('/api/results/:id', auth, async (req, res) => {
    const result = await results.findOne({ _id: req.params.id, authorId: req.user._id, deleted: false }, { projection: { image: 0 } })
    if (!result) throw fail(404, 'Esta foto ya no está disponible.')
    res.json({ result: (await serialize([result], req.user))[0] })
  })
  app.get('/api/results/:id/image', auth, async (req, res) => {
    const result = await results.findOne({ _id: req.params.id, deleted: false }, { projection: { image: 1 } })
    if (!result) throw fail(404, 'Esta foto ya no está disponible.')
    sendImage(res, result.image.mime, Buffer.from(result.image.data.buffer))
  })
  app.patch('/api/results/:id', auth, async (req, res) => {
    const data = z.object({ image: image.optional(), note: note.optional() }).parse(req.body)
    const values = { ...(data.image ? photo(data.image) : {}), ...(data.note !== undefined ? { note: data.note } : {}) }
    if (!Object.keys(values).length) throw fail(400, 'No hay cambios que guardar.')
    const result = await results.findOneAndUpdate({ _id: req.params.id, authorId: req.user._id, deleted: false }, { $set: values }, { returnDocument: 'after', projection: { image: 0 } })
    if (!result) throw fail(404, 'No puedes editar esta foto.')
    res.json({ result: (await serialize([result], req.user))[0] })
  })
  app.delete('/api/results/:id', auth, async (req, res) => {
    const own = { _id: req.params.id, authorId: req.user._id, deleted: false }
    const removed = await results.deleteOne({ ...own, hidden: false })
    // Si está oculta queda una marca sin foto ni nota: borrarla y volver a subirla no la devuelve a la galería
    if (!removed.deletedCount) {
      const kept = await results.updateOne(own, { $set: { deleted: true, note: '' }, $unset: { image: '' } })
      if (!kept.matchedCount) throw fail(404, 'No puedes eliminar esta foto.')
    }
    res.json({ ok: true })
  })
  app.put('/api/results/:id/hidden', auth, async (req, res) => {
    const { hidden } = z.object({ hidden: z.boolean() }).parse(req.body)
    const result = await results.findOne({ _id: req.params.id, deleted: false }, { projection: { postId: 1 } })
    const project = result && await posts.findOne({ _id: result.postId, authorId: req.user._id, deleted: false }, { projection: { _id: 1 } })
    if (!project) throw fail(404, 'Solo quien publicó el proyecto puede hacer esto.')
    await results.updateOne({ _id: result._id }, { $set: { hidden } })
    res.json({ ok: true })
  })
}
