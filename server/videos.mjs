import express from 'express'
import { randomUUID } from 'node:crypto'
import { Binary } from 'mongodb'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { videoLimits } from '../shared/video.mjs'

// Vídeo de un proyecto: se sube antes de publicar (queda pendiente) y la publicación lo reclama con su id.
// Se guarda en trozos para no pasar del límite de 16 MB por documento y poder servir solo el rango que se pide.
const CHUNK = 1024 * 1024
const DAY = 86400000
const HOUR = 3600000

const signatures = {
  // MP4 y MOV: caja «ftyp» al principio
  'video/mp4': data => data.subarray(4, 8).toString('latin1') === 'ftyp',
  'video/quicktime': data => data.subarray(4, 8).toString('latin1') === 'ftyp',
  'video/webm': data => data.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])),
}

/** Id de un vídeo subido, o `null` para quitarlo (solo al editar) */
export const videoId = z.uuid('El vídeo no es válido. Vuelve a elegirlo.')

export function registerVideos(app, { videos, videoChunks, posts, auth, fail }) {
  const perAccount = rateLimit({ windowMs: HOUR, limit: 30, keyGenerator: req => req.user._id, skipFailedRequests: true, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Has subido muchos vídeos seguidos. Espera un rato para volver a intentarlo.' } })
  const raw = express.raw({ type: Object.keys(signatures), limit: videoLimits.bytes })

  async function remove(ids) {
    if (!ids.length) return
    await videoChunks.deleteMany({ videoId: { $in: ids } })
    await videos.deleteMany({ _id: { $in: ids } })
  }

  app.post('/api/videos', auth, perAccount, raw, async (req, res) => {
    const mime = req.get('Content-Type')?.split(';')[0].trim().toLowerCase()
    const data = req.body
    if (!Buffer.isBuffer(data) || !data.length || !signatures[mime]?.(data)) throw fail(400, 'Elige un vídeo MP4, MOV o WebM válido.')
    // Los que se subieron y no llegaron a publicarse
    const stale = await videos.find({ authorId: req.user._id, postId: null, createdAt: { $lt: new Date(Date.now() - DAY) } }, { projection: { _id: 1 } }).toArray()
    await remove(stale.map(v => v._id))
    const id = randomUUID()
    const chunks = []
    for (let n = 0; n * CHUNK < data.length; n++) chunks.push({ _id: `${id}_${n}`, videoId: id, n, data: new Binary(data.subarray(n * CHUNK, (n + 1) * CHUNK)) })
    // Primero los trozos: un vídeo sin todos sus trozos no debe existir
    await videoChunks.insertMany(chunks)
    await videos.insertOne({ _id: id, authorId: req.user._id, postId: null, mime: mime === 'video/quicktime' ? 'video/mp4' : mime, size: data.length, createdAt: new Date() })
    res.status(201).json({ video: { id } })
  })

  /** Une a la publicación un vídeo propio que aún no tenga dueña; devuelve lo que se guarda en ella */
  async function claim(id, authorId, postId) {
    const video = await videos.findOneAndUpdate({ _id: id, authorId, postId: null }, { $set: { postId } }, { returnDocument: 'after' })
    if (!video) throw fail(400, 'El vídeo ya no está disponible. Vuelve a elegirlo.')
    return { id: video._id }
  }
  /** Borra el vídeo anterior de una publicación cuando se cambia o se quita */
  async function release(previous, next) {
    if (previous && previous.id !== next?.id) await remove([previous.id])
  }

  app.get('/api/posts/:id/video', auth, async (req, res) => {
    const post = await posts.findOne({ _id: req.params.id, deleted: false }, { projection: { video: 1 } })
    const video = post?.video && await videos.findOne({ _id: post.video.id, postId: post._id })
    if (!video) throw fail(404, 'Este vídeo ya no está disponible.')
    let start = 0
    let end = video.size - 1
    const range = req.get('Range')?.match(/^bytes=(\d*)-(\d*)$/)
    if (req.get('Range')) {
      if (!range || (!range[1] && !range[2])) return res.status(416).set('Content-Range', `bytes */${video.size}`).end()
      if (range[1]) { start = +range[1]; if (range[2]) end = Math.min(+range[2], end) }
      else start = Math.max(0, video.size - +range[2])
      if (start > end || start >= video.size) return res.status(416).set('Content-Range', `bytes */${video.size}`).end()
      res.status(206).set('Content-Range', `bytes ${start}-${end}/${video.size}`)
    }
    // La URL cambia con el vídeo: se puede conservar, pero solo en el navegador de quien lo pide
    res.set({ 'Cache-Control': 'private, max-age=86400', 'Accept-Ranges': 'bytes', 'Content-Length': String(end - start + 1), 'X-Content-Type-Options': 'nosniff' })
    res.type(video.mime)
    if (req.method === 'HEAD') return res.end()
    const cursor = videoChunks.find({ videoId: video._id, n: { $gte: Math.floor(start / CHUNK), $lte: Math.floor(end / CHUNK) } }).sort({ n: 1 })
    for await (const chunk of cursor) {
      const from = chunk.n * CHUNK
      const part = Buffer.from(chunk.data.buffer).subarray(Math.max(0, start - from), end - from + 1)
      if (!res.write(part)) await new Promise(resolve => res.once('drain', resolve))
      if (res.destroyed) break
    }
    res.end()
  })

  return { claim, release }
}
