import test from 'node:test'
import assert from 'node:assert/strict'
import { buildDemoData, insertDemoData } from '../scripts/demo-data.mjs'

function memoryDatabase() {
  const documents = { users: [], posts: [] }
  const matches = (doc, query) => Object.entries(query).every(([key, value]) =>
    key === '$or' ? value.some(filter => matches(doc, filter)) : doc[key] === value)
  return {
    documents,
    collection(name) {
      const items = documents[name]
      return {
        find: query => ({ toArray: async () => items.filter(doc => matches(doc, query)) }),
        findOne: async query => items.find(doc => matches(doc, query)),
        async updateOne(query, update) {
          if (items.some(doc => matches(doc, query))) return { upsertedCount: 0 }
          assert(!items.some(doc => doc._id === update.$setOnInsert._id))
          items.push(structuredClone(update.$setOnInsert))
          return { upsertedCount: 1 }
        },
      }
    },
  }
}

test('Datos demo compatibles y carga repetible sin sobrescribir contenido', async () => {
  const data = await buildDemoData()
  assert.equal(data.users.length, 4)
  assert.equal(data.posts.length, 7)
  for (const user of data.users) {
    assert.match(user.passwordHash, /^[a-f0-9]+:[a-f0-9]+$/)
    assert(user.email.endsWith('@example.invalid'))
  }
  for (const post of data.posts) {
    assert(data.users.some(user => user._id === post.authorId))
    assert.match(post.image, /^data:image\/jpeg;base64,/)
    assert(post.image.length <= 2_800_000)
    assert.equal(post.deleted, false)
  }
  const db = memoryDatabase()
  const realUser = { _id: 'real', username: 'real', email: 'real@example.test' }
  db.documents.users.push(realUser)
  assert.deepEqual(await insertDemoData(db, data), { users: 4, posts: 7 })
  db.documents.posts[0].description = 'Edición conservada'
  db.documents.posts[1].deleted = true
  assert.deepEqual(await insertDemoData(db, data), { users: 0, posts: 0 })
  assert.equal(db.documents.posts[0].description, 'Edición conservada')
  assert.equal(db.documents.posts[1].deleted, true)
  assert.deepEqual(db.documents.users[0], realUser)

  for (const field of ['username', 'email', '_id']) {
    const conflict = memoryDatabase()
    conflict.documents.users.push({ ...realUser, [field]: data.users[2][field] })
    await assert.rejects(insertDemoData(conflict, data), /Conflicto/)
    assert.equal(conflict.documents.users.length, 1)
    assert.equal(conflict.documents.posts.length, 0)
  }
  const conflict = memoryDatabase()
  conflict.documents.posts.push({ _id: data.posts[5]._id, authorId: 'real' })
  await assert.rejects(insertDemoData(conflict, data), /Conflicto/)
  assert.equal(conflict.documents.users.length, 0)
})
