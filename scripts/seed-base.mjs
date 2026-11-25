import { MongoClient } from 'mongodb'
import { applyBaseData, buildBaseData, hideBaseData } from './base-data.mjs'

let client
try {
  const args = process.argv.slice(2)
  if (args.length > 1 || args.some(arg => !['--apply', '--hide', '--show'].includes(arg))) throw new Error('ARGS')
  const data = await buildBaseData()
  if (!args.length) {
    console.log(`@${data.user.username} · ${data.posts.length} proyectos básicos`)
    for (const post of data.posts) console.log(`  ${post.name} · ${post.level}`)
    console.log('Vista previa local: no se ha conectado a Atlas ni modificado datos.')
    console.log('Para cargarlos en la base de .env: npm run db:seed:base -- --apply')
  } else {
    if (!process.env.MONGODB_URI || !process.env.MONGODB_DB) throw new Error('CONFIG')
    client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    await client.connect()
    const db = client.db(process.env.MONGODB_DB)
    if (args[0] === '--apply') {
      const result = await applyBaseData(db, data)
      console.log(`Carga terminada: ${result.user ? 'cuenta creada' : 'cuenta existente'}, ${result.created} proyectos nuevos y ${result.updated} actualizados.`)
    } else {
      const hidden = args[0] === '--hide'
      console.log(`${await hideBaseData(db, hidden)} proyectos básicos ${hidden ? 'ocultos' : 'visibles'}.`)
    }
  }
} catch (error) {
  // Los errores del driver pueden contener credenciales; no imprimirlos.
  const messages = { ARGS: 'Usa db:seed:base sin argumentos o con --apply, --hide o --show.', CONFIG: 'Falta MONGODB_URI o MONGODB_DB en .env.', CONFLICT: 'Ya existe una cuenta @yarnon o un proyecto ajeno con el mismo identificador. No se ha cargado nada.' }
  console.error(messages[error.message] ?? (error.code === 'ENOENT' ? 'Falta alguna imagen en public/proyectos.' : 'No se pudo completar la operación. Revisa la conexión con Atlas. Puedes repetirla sin duplicar datos.'))
  process.exitCode = 1
} finally {
  await client?.close()
}
