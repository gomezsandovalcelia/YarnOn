import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { WALL } from '../../hooks/useMediaQuery'

// Marco alrededor de la foto desplegada y ancho que se reserva al texto
const FRAME = 16
const MIN_TEXT = 272

// Espera antes de desplegarse: al cruzar el feed con el ratón no se abre todo a su paso
const HOVER_DELAY = 220

type Open = {
  /** Hacia dónde se despliega: en la última columna, hacia la izquierda */
  side: 'left' | 'right'
  closing: boolean
  style: CSSProperties
}

/**
 * Hueco de una publicación en el feed. En pantallas anchas, al dejar el ratón sobre la foto la tarjeta se
 * despliega a dos columnas sobre la de al lado, sin mover el resto (Home.css). Con el dedo no cambia.
 */
export function FeedCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const [open, setOpen] = useState<Open | null>(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Las medidas dependen del ancho, y por debajo de 600 px no hay animación de cierre a la que esperar
  const isOpen = open !== null
  useEffect(() => {
    if (!isOpen) return
    const close = () => setOpen(null)
    window.addEventListener('resize', close)
    return () => window.removeEventListener('resize', close)
  }, [isOpen])

  const expand = () => {
    const card = ref.current
    const photo = card?.querySelector<HTMLImageElement | HTMLVideoElement>('.post__image')
    if (!card || !photo || !card.parentElement) return
    const box = card.getBoundingClientRect()
    const photoBox = photo.getBoundingClientRect()
    const feed = card.parentElement.getBoundingClientRect()
    const fitsRight = box.right + box.width <= feed.right

    // Foto entera: lo más grande posible sin recortarla ni dejar sin sitio al texto
    const gap = parseFloat(getComputedStyle(card.parentElement).columnGap) || 0
    const width = box.width * 2 + gap
    const [w, h] = photo instanceof HTMLVideoElement ? [photo.videoWidth, photo.videoHeight] : [photo.naturalWidth, photo.naturalHeight]
    const ratio = w && h ? w / h : 1
    const photoWidth = Math.min((box.height - FRAME * 2) * ratio, width * 0.56, width - FRAME - MIN_TEXT)
    const photoHeight = photoWidth / ratio
    const area = photoWidth + FRAME
    setOpen({
      side: fitsRight ? 'right' : 'left',
      closing: false,
      style: {
        // La tarjeta deja de ocupar sitio al desplegarse: el hueco conserva su alto
        height: box.height,
        '--photo-area': `${area}px`,
        '--photo-left': `${fitsRight ? FRAME : 0}px`,
        '--photo-top': `${(box.height - photoHeight) / 2}px`,
        '--photo-width': `${photoWidth}px`,
        '--photo-height': `${photoHeight}px`,
        // Dónde estaba la foto con la tarjeta cerrada
        '--from-left': `${fitsRight ? 0 : area - box.width}px`,
        '--from-top': `${photoBox.top - box.top}px`,
        '--from-width': `${photoBox.width}px`,
        '--from-height': `${photoBox.height}px`,
      } as CSSProperties,
    })
  }

  const cancel = () => {
    clearTimeout(timer.current)
    timer.current = 0
  }

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && open) setOpen({ ...open, closing: false })
  }

  const onPointerOver = (e: PointerEvent) => {
    if (open || e.pointerType !== 'mouse' || !window.matchMedia(WALL).matches) return
    if (!(e.target as Element).closest('.post__image-button')) cancel()
    else if (!timer.current) timer.current = window.setTimeout(() => { timer.current = 0; expand() }, HOVER_DELAY)
  }

  const onPointerLeave = () => {
    cancel()
    setOpen((o) => o && { ...o, closing: true })
  }

  const onAnimationEnd = (e: AnimationEvent) => {
    if (e.animationName === 'feed-card-close') setOpen(null)
  }

  const state = open ? ` is-open is-open--${open.side}${open.closing ? ' is-closing' : ''}` : ''

  return (
    <div
      ref={ref}
      className={`feed-card${state}`}
      style={open?.style}
      onPointerEnter={onPointerEnter}
      onPointerOver={onPointerOver}
      onPointerLeave={onPointerLeave}
      onAnimationEnd={onAnimationEnd}
    >
      {children}
    </div>
  )
}
