import { MongoClient } from 'mongodb'
import express from 'express'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.mjs'

const production = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT ?? 3001)
// Proxies de confianza delante de la API (número exacto, nunca «todos»)
const trustProxy = Number(process.env.TRUST_PROXY || 0)
let client
try {
  if (!process.env.MONGODB_URI || !process.env.MONGODB_DB) throw new Error('MISSING_CONFIG')
  if (production && !process.env.APP_ORIGIN?.startsWith('https://')) throw new Error('MISSING_HTTPS_ORIGIN')
  if (!Number.isInteger(trustProxy) || trustProxy < 0) throw new Error('BAD_TRUST_PROXY')
  client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  await client.connect()
  const origins = production ? [new URL(process.env.APP_ORIGIN).origin] : ['http://localhost:5173', 'http://127.0.0.1:5173']
  const app = await createApp(client.db(process.env.MONGODB_DB), { production, origins, trustProxy })
  if (production) {
    const dist = fileURLToPath(new URL('../dist/', import.meta.url))
    app.use(express.static(dist))
    app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }))
  }
  const server = app.listen(port, production ? '0.0.0.0' : '127.0.0.1', () => console.log(`API YarnOn lista en el puerto ${port}.`))
  server.on('error', async () => { console.error('No se pudo abrir el puerto de la API.'); await client.close(); process.exitCode = 1 })
  const close = () => server.close(async () => { await client.close(); process.exit(0) })
  process.on('SIGINT', close)
  process.on('SIGTERM', close)
} catch {
  console.error('No se pudo iniciar la API. Revisa .env, los permisos de Atlas y, en producción, APP_ORIGIN y TRUST_PROXY.')
  await client?.close()
  process.exitCode = 1
}
