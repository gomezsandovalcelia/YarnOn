import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { IconButton } from '../../components/IconButton'
import type { Post } from '../../data/demo'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import pause from '../../assets/icons/video-pause.svg'
import play from '../../assets/icons/video-play.svg'

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * Vídeo de un proyecto en una lista: en bucle y sin sonido, solo mientras se ve casi entero,
 * para no descargar ni reproducir los que quedan fuera. Con movimiento reducido empieza en pausa.
 */
export function useFeedVideo(url?: string) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useMediaQuery(REDUCED_MOTION)
  /** Lo que ha elegido la persona con el botón; si no ha elegido, manda el sistema */
  const [chosen, setChosen] = useState<boolean | null>(null)
  const paused = chosen ?? reduced

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (paused) { video.pause(); return }
    const observer = new IntersectionObserver(([entry]) => {
      // play() falla si el navegador no deja reproducir: se queda la portada
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    }, { threshold: 0.6 })
    observer.observe(video)
    return () => observer.disconnect()
  }, [paused, url])

  return { ref, paused, toggle: () => setChosen(!paused) }
}

type PostVideoProps = {
  post: Post & { video: { url: string } }
  /** En una lista: sin controles, lo gobierna `useFeedVideo` */
  feed?: { ref: RefObject<HTMLVideoElement | null> }
  style?: CSSProperties
}

/** El vídeo en lugar de la foto, que hace de portada mientras carga. En el detalle, con controles y sonido a elección. */
export function PostVideo({ post, feed, style }: PostVideoProps) {
  const reduced = useMediaQuery(REDUCED_MOTION)
  const common = { className: 'post__image project-photo', src: post.video.url, poster: post.image, 'aria-label': post.name, style, muted: true, loop: true, playsInline: true }
  return feed
    ? <video ref={feed.ref} {...common} preload="none" />
    : <video {...common} controls autoPlay={!reduced} preload="metadata" />
}

/** Pausa o reanuda el vídeo de una tarjeta. Va fuera del enlace a la publicación, sobre la esquina de la foto. */
export function VideoToggle({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return <IconButton icon={paused ? play : pause} size={26} label="Pausar vídeo" aria-pressed={paused} className="post__playback" onClick={onToggle} />
}
