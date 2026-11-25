import { Binary } from 'mongodb'
import { z } from 'zod'

const signatures = {
  'image/jpeg': data => data.subarray(0, 3).equals(Buffer.from([255, 216, 255])),
  'image/png': data => data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  'image/webp': data => data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP',
}
/** Primeros bytes suficientes para comprobar la firma sin decodificar la imagen entera */
const HEAD = 32

const split = url => {
  const comma = url.indexOf(',')
  return { mime: url.slice('data:'.length, comma - ';base64'.length), base64: url.slice(comma + 1) }
}
function validSignature(url) {
  const { mime, base64 } = split(url)
  return signatures[mime]?.(Buffer.from(base64.slice(0, HEAD), 'base64')) ?? false
}

/** Imagen como data URL: formato, tamaño y tipo real */
export const image = z.string().max(2_800_000, 'La imagen es demasiado grande.')
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/, 'Selecciona una imagen válida.')
  .refine(validSignature, 'Selecciona una imagen válida.')

export function decodeImage(url) {
  const { mime, base64 } = split(url)
  return { mime, data: new Binary(Buffer.from(base64, 'base64')) }
}

/** Respuesta con una imagen cuya URL lleva la versión: se puede conservar, pero solo en el navegador de quien la pide */
export function sendImage(res, mime, data) {
  res.set('Cache-Control', 'private, max-age=3600')
  res.set('X-Content-Type-Options', 'nosniff')
  res.type(mime)
  res.send(data)
}
