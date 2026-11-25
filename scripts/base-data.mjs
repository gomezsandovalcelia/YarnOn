import { access } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { hashPassword } from '../server/security.mjs'
import { projects } from './base-projects.mjs'

export const baseTag = 'yarnon-base-v1'
const id = key => `${baseTag}:${key}`
// Fecha fija y antigua: en el feed, lo que publica la comunidad sale siempre antes
const start = Date.UTC(2026, 0, 1)

export async function buildBaseData() {
  const user = {
    _id: id('yarnon'), seedTag: baseTag, name: 'YarnOn', username: 'yarnon', email: 'yarnon@example.invalid',
    bio: 'Proyectos básicos para empezar a tejer.', level: '', avatar: '/favicon.png',
    // Contraseña aleatoria que no se guarda: nadie puede entrar con esta cuenta
    authVersion: 0, passwordHash: await hashPassword(randomBytes(32).toString('hex')), createdAt: new Date(start),
  }
  const posts = await Promise.all(projects.map(async ({ key, ...project }, index) => {
    await access(new URL(`../public/proyectos/${key}.webp`, import.meta.url))
    return {
      ...project, _id: id(key), seedTag: baseTag, authorId: user._id, image: `/proyectos/${key}.webp`,
      files: [], attachments: [], youtubeUrl: '', createdAt: new Date(start - index * 3600000),
    }
  }))
  return { user, posts }
}

/** Crea lo que falte y actualiza los textos de lo que ya exista. No restaura lo borrado ni toca nada ajeno. */
export async function applyBaseData(db, { user, posts }) {
  const users = db.collection('users')
  const owned = await users.find({ $or: [{ _id: user._id }, { username: user.username }, { email: user.email }] }).toArray()
  if (owned.some(u => u._id !== user._id || u.seedTag !== baseTag)) throw new Error('CONFLICT')
  const existing = await db.collection('posts').find({ _id: { $in: posts.map(p => p._id) } }).toArray()
  if (existing.some(p => p.seedTag !== baseTag || p.authorId !== user._id)) throw new Error('CONFLICT')

  const { _id, passwordHash, authVersion, createdAt, ...profile } = user
  const result = { user: 0, created: 0, updated: 0 }
  result.user = (await users.updateOne({ _id, seedTag: baseTag }, { $set: profile, $setOnInsert: { passwordHash, authVersion, createdAt } }, { upsert: true })).upsertedCount
  for (const { _id: postId, ...content } of posts) {
    const { upsertedCount, modifiedCount } = await db.collection('posts').updateOne({ _id: postId, seedTag: baseTag }, { $set: content, $setOnInsert: { deleted: false } }, { upsert: true })
    result.created += upsertedCount
    result.updated += modifiedCount
  }
  return result
}

/** Oculta los proyectos básicos sin borrar sus comentarios ni guardados (hidden = false los vuelve a mostrar) */
export async function hideBaseData(db, hidden) {
  const { matchedCount } = await db.collection('posts').updateMany({ seedTag: baseTag }, hidden ? { $set: { deleted: true, deletedAt: new Date() } } : { $set: { deleted: false }, $unset: { deletedAt: '' } })
  return matchedCount
}
