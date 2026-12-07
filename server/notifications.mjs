import { z } from 'zod'

// Notificaciones: lo que otras personas hacen en tus proyectos y en tus dudas. No se guardan aparte: se leen de los
// comentarios, resultados, dudas y respuestas, así que lo que se borra desaparece también de aquí. De cada cuenta
// solo se guarda hasta cuándo las ha visto (`notificationsSeenAt`; sin ese dato, todas son nuevas) y cuáles ha archivado.
const PAGE = 20
// A partir de aquí da igual cuántas sean: en pantalla pone «99+»
const MAX_COUNT = 100
const EXCERPT = 200
const query = z.object({
  box: z.enum(['inbox', 'archived'], 'Solicitud no válida.').default('inbox'),
  before: z.string().regex(/^\d{1,15}_(answer|comment|question|result):[\w:.-]{1,80}$/, 'Solicitud no válida.').optional(),
})

export function registerNotifications(app, { comments, results, questions, answers, archived, posts, users, auth, publicUser, publicFields, fail }) {
  /** Consultas de cada tipo para una cuenta y los datos que hacen falta para contarlo */
  async function sources(me, since = null) {
    const projects = new Map((await posts.find({ authorId: me, deleted: false }, { projection: { name: 1, authorId: 1 } }).toArray()).map(p => [p._id, p]))
    const own = [...projects.keys()]
    // Cada respuesta actualiza la fecha de su duda: con `since` basta mirar las que se han movido
    const threads = await questions.find({ $or: [{ authorId: me }, { ownerId: me }], ...(since ? { activityAt: { $gt: since } } : {}) }, { projection: { postId: 1, authorId: 1 } }).toArray()
    const others = threads.filter(q => q.authorId === me).map(q => q.postId)
    for (const p of await posts.find({ _id: { $in: others }, deleted: false }, { projection: { name: 1, authorId: 1 } }).toArray()) projects.set(p._id, p)
    const visible = new Map(threads.filter(q => projects.has(q.postId)).map(q => [q._id, q]))
    const byOthers = { authorId: { $ne: me }, ...(since ? { createdAt: { $gt: since } } : {}) }
    return {
      projects, threads: visible,
      lists: [
        ['answer', answers, { ...byOthers, questionId: { $in: [...visible.keys()] } }],
        ['comment', comments, { ...byOthers, postId: { $in: own } }],
        ['question', questions, { ...byOthers, postId: { $in: own } }],
        ['result', results, { ...byOthers, postId: { $in: own }, deleted: false, hidden: false }],
      ],
    }
  }

  app.get('/api/account/notifications', auth, async (req, res) => {
    const me = req.user._id
    const { box, before: after } = query.parse(req.query)
    const [, ms, lastType, lastId] = after?.match(/^(\d+)_([a-z]+):(.+)$/) ?? []
    const date = new Date(+ms)
    // Los empates de fecha se ordenan por tipo e id
    const before = type => !ms ? {}
      : type === lastType ? { $or: [{ createdAt: { $lt: date } }, { createdAt: date, _id: { $lt: lastId } }] }
        : { createdAt: type < lastType ? { $lte: date } : { $lt: date } }
    const { projects, threads, lists } = await sources(me)
    const put = await archived.find({ userId: me }).toArray()
    const kept = type => ({ _id: { [box === 'archived' ? '$in' : '$nin']: put.filter(a => a.type === type).map(a => a.targetId) } })
    const found = (await Promise.all(lists.map(async ([type, collection, filter]) =>
      (await collection.find({ $and: [filter, kept(type), before(type)] }, { projection: { image: 0 } }).sort({ createdAt: -1, _id: -1 }).limit(PAGE + 1).toArray())
        .map(doc => ({ key: `${type}:${doc._id}`, type, doc })),
    ))).flat().sort((a, b) => b.doc.createdAt - a.doc.createdAt || (a.key < b.key ? 1 : -1))
    const list = found.slice(0, PAGE)
    const people = new Map((await users.find({ _id: { $in: [...new Set(list.map(n => n.doc.authorId))] } }, { projection: publicFields }).toArray()).map(u => [u._id, publicUser(u)]))
    const seen = req.user.notificationsSeenAt ?? new Date(0)
    const last = list.at(-1)
    res.json({
      notifications: list.map(({ key, type, doc }) => {
        const thread = type === 'answer' ? threads.get(doc.questionId) : undefined
        const project = projects.get(thread?.postId ?? doc.postId)
        return {
          id: key, type, createdAt: doc.createdAt, unread: doc.createdAt > seen, author: people.get(doc.authorId),
          text: [...(type === 'result' ? doc.note : doc.text)].slice(0, EXCERPT).join(''),
          project: { id: project._id, name: project.name },
          ...(type === 'answer' ? { questionId: doc.questionId, asked: thread.authorId === me } : {}),
          ...(type === 'question' ? { questionId: doc._id } : {}),
          ...(type === 'result' ? { result: { id: doc._id, image: `/api/results/${doc._id}/image?v=${doc.imageAt.getTime()}` } } : {}),
        }
      }),
      next: found.length > PAGE ? `${last.doc.createdAt.getTime()}_${last.key}` : null,
    })
  })
  app.get('/api/account/notifications/count', auth, async (req, res) => {
    const { lists } = await sources(req.user._id, req.user.notificationsSeenAt ?? new Date(0))
    const counts = await Promise.all(lists.map(([, collection, filter]) => collection.countDocuments(filter, { limit: MAX_COUNT })))
    res.json({ count: Math.min(counts.reduce((sum, n) => sum + n, 0), MAX_COUNT) })
  })
  app.put('/api/account/notifications/:key/archived', auth, async (req, res) => {
    const me = req.user._id
    const { archived: on } = z.object({ archived: z.boolean() }).parse(req.body)
    const [, type, targetId] = req.params.key.match(/^([a-z]+):(.+)$/) ?? []
    const [, collection, filter] = (await sources(me)).lists.find(([name]) => name === type) ?? []
    // Solo las que son de esta cuenta y siguen existiendo
    if (!collection || !await collection.findOne({ $and: [filter, { _id: targetId }] }, { projection: { _id: 1 } })) throw fail(404, 'Esta notificación ya no está disponible.')
    const _id = `${me}|${req.params.key}`
    if (on) await archived.updateOne({ _id }, { $setOnInsert: { userId: me, type, targetId } }, { upsert: true })
    else await archived.deleteOne({ _id })
    res.json({ ok: true })
  })
  app.put('/api/account/notifications/seen', auth, async (req, res) => {
    // Hasta la última que se ha mostrado: lo que llegue entretanto sigue siendo nuevo. Nunca hacia atrás ni al futuro
    const { until } = z.object({ until: z.iso.datetime('Solicitud no válida.') }).parse(req.body)
    await users.updateOne({ _id: req.user._id }, { $max: { notificationsSeenAt: new Date(Math.min(Date.parse(until), Date.now())) } })
    res.json({ ok: true })
  })
}
