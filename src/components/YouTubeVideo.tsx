import { youtubeId } from '../../shared/youtube.mjs'
import './YouTubeVideo.css'

type YouTubeVideoProps = {
  /** Enlace guardado; si no es de YouTube, no se muestra nada */
  url?: string
  /** Nombre del reproductor para lectores de pantalla */
  title: string
}

/** Vídeo de YouTube incrustado sin cookies, con enlace para abrirlo allí. */
export function YouTubeVideo({ url = '', title }: YouTubeVideoProps) {
  const id = youtubeId(url)
  if (!id) return null
  return (
    <div className="youtube-video">
      <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${id}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      <a className="youtube-video__link text-body" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Ver en YouTube ↗</a>
    </div>
  )
}
