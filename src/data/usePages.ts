import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'
import { useAuth } from './AuthContext'

/**
 * Lista de la API por páginas con cursor (`next`). `key` es el campo de la respuesta con los elementos y
 * `Extra`, el resto de lo que trae. Se vacía al cambiar `path`.
 */
export function usePages<T extends { id: string }, Extra = unknown>(path: string, key: string) {
  type Page = { items: T[]; next: string | null; extra: Partial<Extra> }
  const [page, setPage] = useState<Page>({ items: [], next: null, extra: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { entries } = useAuth()
  // Al cambiar de lista o recargarla, las respuestas anteriores ya no valen
  const visit = useRef(0)

  const load = useCallback(async (before: string | null) => {
    if (!before) visit.current++
    const current = visit.current
    setLoading(true); setError('')
    try {
      const { [key]: list, next, ...extra } = await api<Record<string, unknown>>(before ? `${path}${path.includes('?') ? '&' : '?'}before=${encodeURIComponent(before)}` : path)
      if (current !== visit.current) return
      const items = list as T[]
      setPage(old => ({
        items: before ? [...old.items, ...items.filter(i => !old.items.some(o => o.id === i.id))] : items,
        next: next as string | null, extra: extra as Partial<Extra>,
      }))
    } catch (e) { if (current === visit.current) setError((e as Error).message) }
    finally { if (current === visit.current) setLoading(false) }
  }, [path, key])

  useEffect(() => {
    setPage({ items: [], next: null, extra: {} })
    void load(null)
    return () => { visit.current++ }
  }, [load])

  // Si falló con la sesión caducada, se repite al volver a entrar
  useEffect(() => { if (error) void load(page.next) }, [entries])

  return {
    ...page, loading, error,
    /** La página siguiente, o la primera si no llegó a cargarse */
    loadMore: () => load(page.next),
    /** Quita uno de la lista, ya confirmado por la API */
    remove: (id: string) => setPage(old => ({ ...old, items: old.items.filter(i => i.id !== id) })),
    /** Desde el principio, sin vaciar la lista mientras llega */
    reload: () => load(null),
  }
}
