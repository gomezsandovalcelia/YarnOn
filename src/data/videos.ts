import { videoLimits } from '../../shared/video.mjs'
import { api } from './api'

export const videoError = 'Elige un vídeo MP4, MOV o WebM de hasta 3 minutos y 30 MB.'

/** Vídeo elegido en el formulario: el que ya tenía la publicación (solo `url`) o uno nuevo por subir (`file`) */
export type VideoValue = { url: string; file?: File } | null

/** Sube el vídeo sin publicarlo todavía; la publicación lo reclama después con su id. */
export const uploadVideo = async (file: File) => (await api<{ video: { id: string } }>('/videos', { method: 'POST', body: file })).video.id

/** Id que se envía al guardar: nuevo, `null` para quitar el que había, o `undefined` si no cambia */
export async function videoChange(value: VideoValue, had: boolean) {
  if (value?.file) return uploadVideo(value.file)
  return value ? undefined : had ? null : undefined
}

/**
 * Comprueba un vídeo elegido y saca un fotograma como portada (JPEG de 1080 px como máximo).
 * La duración solo se puede comprobar aquí: el servidor no decodifica vídeos.
 */
export function readVideo(file: File): Promise<{ url: string; poster: string }> {
  return new Promise((resolve, reject) => {
    if (!videoLimits.types.includes(file.type) || file.size > videoLimits.bytes) return reject(new Error(videoError))
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    const fail = () => { URL.revokeObjectURL(url); reject(new Error(videoError)) }
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.onerror = fail
    video.onloadedmetadata = () => {
      if (!video.videoWidth || !(video.duration <= videoLimits.seconds)) return fail()
      // Un poco después del principio: el primer fotograma suele ser negro
      video.currentTime = Math.min(0.5, video.duration / 2)
    }
    video.onseeked = () => {
      const scale = Math.min(1, 1080 / Math.max(video.videoWidth, video.videoHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(video.videoWidth * scale)
      canvas.height = Math.round(video.videoHeight * scale)
      canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height)
      resolve({ url, poster: canvas.toDataURL('image/jpeg', 0.85) })
    }
    video.src = url
  })
}
