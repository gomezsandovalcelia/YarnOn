import type { InputHTMLAttributes } from 'react'
import { youtubeId } from '../../shared/youtube.mjs'
import { TextField } from './TextField'

export const youtubeError = 'Introduce un enlace válido a un vídeo de YouTube.'
/** Vacío o un vídeo de YouTube: lo mismo que acepta el servidor */
export const validYouTube = (value: string) => !value.trim() || !!youtubeId(value)

type YouTubeFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> & { value: string; label?: string }

/** Enlace opcional a un vídeo de YouTube. El error lo muestra el formulario, junto a su botón. */
export function YouTubeField({ label = 'Vídeo de YouTube (opcional)', ...props }: YouTubeFieldProps) {
  return <TextField label={label} type="url" inputMode="url" autoComplete="off" placeholder="https://www.youtube.com/watch?v=..." maxLength={2048} {...props} />
}
