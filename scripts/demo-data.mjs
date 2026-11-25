import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { hashPassword } from '../server/security.mjs'

export const seedTag = 'yarnon-feed-demo-v1'
const id = key => `${seedTag}:${key}`

async function image(path) {
  const bytes = await readFile(new URL(`../src/assets/${path}`, import.meta.url))
  const mime = path.endsWith('.png') ? 'png' : 'jpeg'
  const value = `data:image/${mime};base64,${bytes.toString('base64')}`
  if (value.length > 2_800_000) throw new Error('Una imagen supera el límite de la app.')
  return value
}

export async function buildDemoData() {
  const profiles = [
    ['maria', 'María · Demo', 'Principiante', 'maria.png'],
    ['lucia', 'Lucía · Demo', 'Intermedio', 'post2-author.png'],
    ['crochet', 'Crochet Lover · Demo', 'Avanzado', 'post3-author.png'],
    ['sofia', 'Sofía · Demo', 'Principiante', 'flowers.png'],
  ]
  const users = await Promise.all(profiles.map(async ([key, name, level, avatar]) => ({
    _id: id(key), seedTag, name, username: `demo_${key}`, email: `demo_${key}@example.invalid`,
    bio: 'Perfil ficticio para probar YarnOn.', level, avatar: await image(`avatars/${avatar}`),
    authVersion: 0, passwordHash: await hashPassword(randomBytes(32).toString('hex')), createdAt: new Date(),
  })))
  const projects = [
    ['bolso', 'maria', 'Bolso tricolor', 'Un bolso alegre para llevar mis ovillos. Mi primer proyecto con cambios de color.', 'bolso-tricolor.jpg', 'Principiante', 'Algodón'],
    ['flores', 'lucia', 'Mini bolsa floral', 'Una bolsita con flores para regalar.\nLa hice con restos de hilo de otros proyectos.', 'mini-bolsa.jpg', 'Intermedio', 'Acrílico'],
    ['mariposa', 'crochet', 'Top mariposa', 'Probando una forma de mariposa para el verano. Me encanta cómo quedan las alas.', 'top-mariposa.jpg', 'Avanzado', 'Algodón'],
    ['fresas', 'maria', 'Granny square de fresas 🍓', 'Un cuadradito de fresas para empezar una manta poco a poco.', 'mine/granny-fresas.jpg', 'Principiante', 'Algodón'],
    ['lazos', 'lucia', 'Granny squares con lazos para una manta de muchos colores', 'Lazos en relieve y colores suaves. Esta publicación también sirve para probar los títulos largos del feed.', 'mine/granny-lazos.jpg', 'Intermedio', 'Lana'],
    ['funda', 'crochet', 'Funda para la consola', 'Una funda de crochet para llevar la consola protegida en el bolso.', 'mine/funda-switch.jpg', 'Intermedio', 'Algodón'],
    ['abejas', 'sofia', 'Bolso de abejas', 'Mi primer bolso con apliques.', 'explore/bolso-abejas.jpg', 'Intermedio', 'Algodón'],
  ]
  const posts = await Promise.all(projects.map(async ([key, author, name, description, photo, level, material], index) => ({
    _id: id(key), seedTag, authorId: id(author), name, description: `${description}\n\nProyecto de ejemplo.`,
    image: await image(`posts/${photo}`), level, material, thickness: 'Medio', needle: '3.00 - 3.50mm',
    files: [], attachments: [], youtubeUrl: '', deleted: false, createdAt: new Date(Date.now() - index * 3600000),
  })))
  return { users, posts }
}

export async function insertDemoData(db, data) {
  // Comprobar todos los conflictos antes de insertar el primer documento.
  for (const user of data.users) {
    const matches = await db.collection('users').find({ $or: [{ _id: user._id }, { username: user.username }, { email: user.email }] }).toArray()
    if (matches.some(existing => existing._id !== user._id || existing.seedTag !== seedTag)) {
      throw new Error('Conflicto con una cuenta existente. No se ha iniciado la carga.')
    }
  }
  for (const post of data.posts) {
    const existing = await db.collection('posts').findOne({ _id: post._id })
    if (existing && (existing.seedTag !== seedTag || existing.authorId !== post.authorId)) {
      throw new Error('Conflicto con un proyecto existente. No se ha iniciado la carga.')
    }
  }
  const counts = { users: 0, posts: 0 }
  for (const collection of ['users', 'posts']) {
    for (const document of data[collection]) {
      const result = await db.collection(collection).updateOne(
        { _id: document._id, seedTag }, { $setOnInsert: document }, { upsert: true },
      )
      counts[collection] += result.upsertedCount
    }
  }
  return counts
}
