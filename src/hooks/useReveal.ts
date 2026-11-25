import { useLayoutEffect, useRef, type RefObject } from 'react'

const STAGGER = 80 // ms entre elementos que aparecen a la vez
const MAX_STEPS = 6 // para que los últimos de un grupo grande no tarden

type RevealOptions = {
  /** Muestra sin animar lo que ya está a la vista al montar (p. ej. al volver a mitad del feed) */
  skipInitial?: boolean
}

/**
 * Anima los elementos con `data-reveal` cuando entran en el contenedor al hacer scroll.
 * Cada uno se anima una sola vez; qué animación lleva cada parte se decide en motion.css.
 * Sin este hook en el contenedor, los elementos se ven con normalidad.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, { skipInitial = false }: RevealOptions = {}) {
  const skipOnMount = useRef(skipInitial) // solo cuenta el valor al montar

  // Antes de pintar: si no, los elementos se verían un instante antes de ocultarse
  useLayoutEffect(() => {
    const root = ref.current
    // Sin esta función del navegador, todo se ve desde el principio
    if (!root || typeof IntersectionObserver === 'undefined') return

    let first = true
    const observer = new IntersectionObserver(
      (entries) => {
        const skip = first && skipOnMount.current
        first = false
        let step = 0
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          const above = !!entry.rootBounds && entry.boundingClientRect.bottom <= entry.rootBounds.top
          if (!entry.isIntersecting && !above) continue
          observer.unobserve(el)
          // Lo que queda por encima ya se ha pasado: no debe saltar al volver a subir
          if (skip || above) {
            el.dataset.revealed = 'done'
            continue
          }
          el.style.setProperty('--reveal-delay', `${Math.min(step++, MAX_STEPS) * STAGGER}ms`)
          el.dataset.revealed = 'in'
          // Al terminar se quitan las animaciones para no interferir con hover, guardar, etc.
          void Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => {
            if (el.dataset.revealed === 'in') el.dataset.revealed = 'done'
          })
        }
      },
      // Margen inferior: aparecen por encima de la barra de navegación, no detrás
      { root, rootMargin: '0px 0px -96px 0px' },
    )

    const observeNew = () => root.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => observer.observe(el))
    root.dataset.revealRoot = ''
    observeNew()
    // Publicaciones añadidas después (resultados de búsqueda, deshacer un borrado…)
    const mutations = new MutationObserver(observeNew)
    mutations.observe(root, { childList: true, subtree: true })

    // Si el navegador no llega a avisar, se muestra todo: nada debe quedarse oculto
    const fallback = setTimeout(() => { if (first) delete root.dataset.revealRoot }, 2000)

    return () => {
      clearTimeout(fallback)
      observer.disconnect()
      mutations.disconnect()
      delete root.dataset.revealRoot
    }
  }, [ref])
}
