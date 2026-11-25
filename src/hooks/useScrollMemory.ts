import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

const positions = new Map<string, number>()

// Tiempo que se espera a contenido que llega después (p. ej. los resultados del perfil)
const WAIT = 2000

/**
 * Recuerda el scroll de un contenedor y lo recupera al volver. `key` identifica la visita: con la de
 * useLocation solo se recupera al ir atrás o adelante; una fija lo recupera siempre.
 * Devuelve si al montar había un scroll que recuperar.
 */
export function useScrollMemory(ref: RefObject<HTMLElement | null>, key: string) {
  const [restored] = useState(() => (positions.get(key) ?? 0) > 0)
  const current = useRef(key)

  // Antes de pintar, para que no se vea el principio al volver
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const top = positions.get(current.current) ?? 0
    let waiting = false
    const restore = () => {
      el.scrollTop = top
      waiting = Math.abs(el.scrollTop - top) > 1
      if (!waiting) stop()
    }
    const mutations = new MutationObserver(restore)
    const stop = () => {
      waiting = false
      mutations.disconnect()
    }
    const save = () => { if (!waiting) positions.set(current.current, el.scrollTop) }
    restore()
    if (waiting) mutations.observe(el, { childList: true, subtree: true })
    const timer = setTimeout(stop, WAIT)
    // Si se desplaza mientras tanto, manda la persona
    const gestures = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    for (const g of gestures) el.addEventListener(g, stop, { passive: true })
    el.addEventListener('scroll', save, { passive: true })
    return () => {
      clearTimeout(timer)
      stop()
      for (const g of gestures) el.removeEventListener(g, stop)
      el.removeEventListener('scroll', save)
    }
  }, [ref])

  // La misma pantalla puede pasar a otra entrada del historial (filtros, comentarios)
  useLayoutEffect(() => {
    if (current.current === key) return
    current.current = key
    if (ref.current) positions.set(key, ref.current.scrollTop)
  }, [ref, key])

  return restored
}
