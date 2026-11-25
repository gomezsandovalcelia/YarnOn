import { MongoClient } from 'mongodb'
import { buildDemoData, insertDemoData } from './demo-data.mjs'

let client
try {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--apply')) throw new Error('Usa db:seed:demo con --apply o sin argumentos.')
  const data = await buildDemoData()
  console.log(`Datos de ejemplo: ${data.users.length} usuarios y ${data.posts.length} proyectos con fotos.`)
  for (const user of data.users) console.log(`  @${user.username} · ${user.level}`)
  for (const post of data.posts) console.log(`  ${post.name}`)
  if (!args.includes('--apply')) {
    console.log('Vista previa local: no se ha conectado a Atlas ni modificado datos.')
    console.log('Para cargar en la base de .env: npm run db:seed:demo -- --apply')
  } else {
    if (!process.env.MONGODB_URI || !process.env.MONGODB_DB) throw new Error('Falta MONGODB_URI o MONGODB_DB en .env.')
    client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    await client.connect()
    const db = client.db(process.env.MONGODB_DB)
    await db.collection('users').createIndex({ email: 1 }, { unique: true })
    await db.collection('users').createIndex({ username: 1 }, { unique: true })
    const result = await insertDemoData(db, data)
    console.log(`Carga terminada: ${result.users} usuarios y ${result.posts} proyectos nuevos. Los existentes se conservan.`)
  }
} catch {
  // Los errores del driver pueden contener credenciales; no imprimirlos.
  console.error('No se pudo completar la carga. Revisa argumentos, imágenes, configuración de Atlas y posibles conflictos con usuarios demo. Puedes repetir el comando sin duplicar datos.')
  process.exitCode = 1
} finally {
  await client?.close()
}
