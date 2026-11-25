import { useEffect, type RefObject } from 'react'
import { DESKTOP } from './useMediaQuery'

const DRAG_THRESHOLD = 5 // px antes de considerar que es un arrastre y no un clic
const FRICTION = 0.95

/**
 * Permite desplazar un contenedor arrastrando con el ratón, como con el dedo en un móvil.
 * En pantallas táctiles no hace nada (ya funciona de forma nativa) y en escritorio tampoco:
 * allí hay rueda y barra, y arrastrar debe servir para seleccionar texto.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    let startY = 0
    let startScroll = 0
    let lastY = 0
    let lastTime = 0
    let velocity = 0
    let dragging = false
    let pressed = false
    let frame = 0

    const stopInertia = () => cancelAnimationFrame(frame)

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || window.matchMedia(DESKTOP).matches) return
      if ((e.target as HTMLElement).closest('input, textarea, select, video')) return
      stopInertia()
      pressed = true
      dragging = false
      startY = lastY = e.clientY
      startScroll = el.scrollTop
      lastTime = performance.now()
      velocity = 0
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!pressed) return
      const dy = e.clientY - startY
      if (!dragging && Math.abs(dy) < DRAG_THRESHOLD) return
      if (!dragging) {
        dragging = true
        el.setPointerCapture(e.pointerId)
        el.style.cursor = 'grabbing'
        el.style.userSelect = 'none'
      }
      el.scrollTop = startScroll - dy
      const now = performance.now()
      const dt = Math.max(1, now - lastTime)
      velocity = (lastY - e.clientY) / dt // px por ms
      lastY = e.clientY
      lastTime = now
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!pressed) return
      pressed = false
      if (!dragging) return
      el.releasePointerCapture(e.pointerId)
      el.style.cursor = ''
      el.style.userSelect = ''
      // Evita que soltar tras arrastrar cuente como clic (p. ej. abrir una publicación)
      const swallowClick = (ev: MouseEvent) => ev.stopPropagation()
      el.addEventListener('click', swallowClick, { capture: true, once: true })
      setTimeout(() => {
        el.removeEventListener('click', swallowClick, { capture: true })
        dragging = false
      }, 0)

      // Inercia al soltar
      let v = velocity * 16
      const step = () => {
        if (Math.abs(v) < 0.5) return
        el.scrollTop += v
        v *= FRICTION
        frame = requestAnimationFrame(step)
      }
      if (performance.now() - lastTime < 100) frame = requestAnimationFrame(step)
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)
    el.addEventListener('wheel', stopInertia, { passive: true })
    return () => {
      stopInertia()
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)
      el.removeEventListener('wheel', stopInertia)
    }
  }, [ref])
}
