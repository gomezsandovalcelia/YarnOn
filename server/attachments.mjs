import { randomUUID } from 'node:crypto'
import { Binary } from 'mongodb'
import { z } from 'zod'

export const MAX_FILE_SIZE = 3 * 1024 * 1024
export const attachmentSchema = z.array(z.union([
  z.object({ id: z.string().uuid() }),
  z.object({ name: z.string().trim().min(1).max(160), data: z.string().max(4 * 1024 * 1024).regex(/^[A-Za-z0-9+/]+={0,2}$/) }),
])).max(3, 'Puedes adjuntar hasta 3 patrones.')
const invalid = message => Object.assign(new Error(message), { status: 400, expose: 'yarnon' })

export function prepareAttachments(input, existing = []) {
  const ids = new Set()
  return input.map(file => {
    if ('id' in file) {
      const previous = existing.find(item => item.id === file.id)
      if (!previous || ids.has(file.id)) throw invalid('El archivo adjunto no pertenece a esta publicación o está repetido.')
      ids.add(file.id)
      return previous
    }
    const name = file.name.replace(/[\x00-\x1f\x7f/\\]/g, '_')
    const data = Buffer.from(file.data, 'base64')
    if (!data.length || data.length > MAX_FILE_SIZE || data.toString('base64') !== file.data) throw invalid('Cada patrón debe ocupar como máximo 3 MB y contener datos válidos.')
    const extension = name.split('.').pop().toLowerCase()
    let mime
    if (extension === 'pdf' && data.subarray(0, 5).toString() === '%PDF-') mime = 'application/pdf'
    if (['jpg', 'jpeg'].includes(extension) && data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) mime = 'image/jpeg'
    if (extension === 'png' && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) mime = 'image/png'
    if (extension === 'webp' && data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP') mime = 'image/webp'
    if (!mime) throw invalid('El patrón debe ser un PDF o una imagen PNG, JPG o WebP válida.')
    return { id: randomUUID(), name, size: data.length, mime, data: new Binary(data) }
  })
}
