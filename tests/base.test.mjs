import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { applyBaseData, baseTag, buildBaseData, hideBaseData } from '../scripts/base-data.mjs'

function memoryDatabase() {
  const documents = { users: [], posts: [] }
  const matches = (doc, query) => Object.entries(query).every(([key, value]) =>
    key === '$or' ? value.some(filter => matches(doc, filter)) : value?.$in ? value.$in.includes(doc[key]) : doc[key] === value)
  const change = (doc, update) => {
    const before = JSON.stringify(doc)
    Object.assign(doc, structuredClone(update.$set))
    for (const key of Object.keys(update.$unset ?? {})) delete doc[key]
    return Number(JSON.stringify(doc) !== before)
  }
  return {
    documents,
    collection: name => ({
      find: query => ({ toArray: async () => documents[name].filter(doc => matches(doc, query)) }),
      async updateOne(query, update) {
        const doc = documents[name].find(item => matches(item, query))
        if (doc) return { upsertedCount: 0, modifiedCount: change(doc, update) }
        assert(!documents[name].some(item => item._id === query._id))
        documents[name].push(structuredClone({ ...query, ...update.$setOnInsert, ...update.$set }))
        return { upsertedCount: 1, modifiedCount: 0 }
      },
      async updateMany(query, update) {
        const list = documents[name].filter(doc => matches(doc, query))
        list.forEach(doc => change(doc, update))
        return { matchedCount: list.length }
      },
    }),
  }
}

test('30 proyectos completos, con etiquetas de la app y cuentas de puntos coherentes', async () => {
  const { user, posts } = await buildBaseData()
  const tags = await readFile(new URL('../src/data/demo.ts', import.meta.url), 'utf8')
  assert.equal(posts.length, 30)
  assert.equal(new Set(posts.map(p => p._id)).size, 30)
  assert.equal(new Set(posts.map(p => p.name)).size, 30)
  for (const post of posts) {
    assert.equal(post.authorId, user._id)
    for (const tag of [post.level, post.material, post.thickness, post.needle]) assert(tags.includes(`'${tag}'`), `${post.name}: ${tag}`)
    assert(post.name.length <= 120 && post.description)
    assert(post.pattern.size && post.pattern.materials.length && post.pattern.sections.length)
    for (const { title, steps } of post.pattern.sections) {
      assert(title && steps.length && steps.every(Boolean), post.name)
      // Vueltas en espiral: de cada una salen los puntos que indica el paréntesis
      let previous = null
      for (const step of steps) {
        const total = Number(step.match(/\((\d+)\)/)?.[1]) || null
        const repeat = step.match(/^V\d+: \*(\d+) pb, 1 (aum|dism)\*; rep 6 veces/)
        const double = step.match(/^V\d+: (?:1 aum en cada punto|6 dism)/)
        if (repeat && previous) {
          const plain = Number(repeat[1])
          assert.equal(6 * (plain + (repeat[2] === 'aum' ? 1 : 2)), previous, `${post.name}: ${step}`)
          assert.equal(6 * (plain + (repeat[2] === 'aum' ? 2 : 1)), total, `${post.name}: ${step}`)
        }
        if (double && previous) assert.equal(total, step.includes('aum') ? previous * 2 : previous / 2, `${post.name}: ${step}`)
        if (/^V\d/.test(step) && total) previous = total
      }
    }
  }
})

test('Carga repetible: actualiza textos, respeta lo oculto y no pisa contenido ajeno', async () => {
  const data = await buildBaseData()
  const db = memoryDatabase()
  const real = { _id: 'real', username: 'real', email: 'real@example.test' }
  db.documents.users.push({ ...real })
  assert.deepEqual(await applyBaseData(db, data), { user: 1, created: 30, updated: 0 })
  assert.deepEqual(await applyBaseData(db, data), { user: 0, created: 0, updated: 0 })
  assert(db.documents.posts.every(p => p.deleted === false && p.seedTag === baseTag))
  const { passwordHash } = db.documents.users[1]

  db.documents.posts[0].description = 'Texto antiguo'
  db.documents.posts[1].deleted = true
  assert.deepEqual(await applyBaseData(db, await buildBaseData()), { user: 0, created: 0, updated: 1 })
  assert.equal(db.documents.posts[0].description, data.posts[0].description)
  assert.equal(db.documents.posts[1].deleted, true)
  assert.equal(db.documents.users[1].passwordHash, passwordHash)
  assert.deepEqual(db.documents.users[0], real)

  db.documents.posts.push({ _id: 'ajeno', deleted: false })
  assert.equal(await hideBaseData(db, true), 30)
  assert.equal(db.documents.posts.filter(p => p.deleted).length, 30)
  assert.equal(await hideBaseData(db, false), 30)
  assert(db.documents.posts.every(p => p.deleted === false && !('deletedAt' in p)))

  const conflict = memoryDatabase()
  conflict.documents.users.push({ ...real, username: 'yarnon' })
  await assert.rejects(applyBaseData(conflict, data), /CONFLICT/)
  assert.equal(conflict.documents.users.length, 1)
  assert.equal(conflict.documents.posts.length, 0)
})
