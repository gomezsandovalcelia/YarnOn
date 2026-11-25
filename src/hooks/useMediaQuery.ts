import { useCallback, useSyncExternalStore } from 'react'

/* Puntos de corte de la app. Los mismos valores se usan en los @media de los CSS.
   < 600: móvil (diseño de Figma) · 600-899: tableta, con varias columnas · ≥ 900: escritorio, con barra lateral */
export const WALL = '(min-width: 600px)'
export const DESKTOP = '(min-width: 900px)'

export function useMediaQuery(query: string) {
  const subscribe = useCallback((notify: () => void) => {
    const list = window.matchMedia(query)
    list.addEventListener('change', notify)
    return () => list.removeEventListener('change', notify)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
