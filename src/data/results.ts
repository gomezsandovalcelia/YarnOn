import { useCallback, useEffect, useState } from 'react'
import type { User } from './demo'
import { api } from './api'
import { useAuth } from './AuthContext'

/** Foto de cómo le ha quedado a alguien el proyecto de otra persona */
export type Result = {
  id: string
  image: string
  note: string
  createdAt: string
  author: User
  /** Quitada de la galería por quien publicó el proyecto (solo lo saben esa persona y quien la hizo) */
  hidden: boolean
  /** Si el original se borra solo queda su nombre */
  project: { id: string; name: string; description: string; author?: User; available: boolean }
}

type Page = { results: Result[]; more: boolean; total: number; mine?: Result | null }
const empty: Page = { results: [], more: false, total: 0, mine: null }

/** Resultados de un proyecto (`/posts/:id/results`) o de una persona (`/users/:id/results`), por páginas. */
export function useResults(path: string) {
  const [page, setPage] = useState<Page>(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { entries } = useAuth()

  const load = useCallback(async (offset: number, active: () => boolean = () => true) => {
    setLoading(true); setError('')
    try {
      const next = await api<Page>(`${path}?offset=${offset}`)
      if (!active()) return
      // Si entretanto alguien ha subido una foto, la página siguiente puede repetir alguna
      setPage(old => offset === 0 ? next : { ...next, results: [...old.results, ...next.results.filter(r => !old.results.some(o => o.id === r.id))] })
    } catch (e) { if (active()) setError((e as Error).message) }
    finally { if (active()) setLoading(false) }
  }, [path])

  useEffect(() => {
    let active = true
    setPage(empty)
    void load(0, () => active)
    return () => { active = false }
  }, [load])

  // Si falló con la sesión caducada, se repite al volver a entrar
  useEffect(() => { if (error) void load(page.results.length) }, [entries])

  return {
    ...page, mine: page.mine ?? null, loading, error,
    /** La página siguiente, o la primera si no llegó a cargarse */
    loadMore: () => load(page.results.length),
    /** Desde el principio, sin vaciar la galería mientras llega */
    reload: () => load(0),
    setHidden: async (id: string, hidden: boolean) => {
      await api(`/results/${id}/hidden`, { method: 'PUT', body: { hidden } })
      setPage(p => ({ ...p, total: p.total + (hidden ? -1 : 1), results: p.results.map(r => r.id === id ? { ...r, hidden } : r) }))
    },
  }
}

export type Results = ReturnType<typeof useResults>

export const getResult = (id: string) => api<{ result: Result }>(`/results/${id}`)
export const createResult = (postId: string, data: { image: string; note: string }) => api<{ result: Result }>(`/posts/${postId}/results`, { method: 'POST', body: data })
export const updateResult = (id: string, data: { image?: string; note?: string }) => api<{ result: Result }>(`/results/${id}`, { method: 'PATCH', body: data })
export const deleteResult = (id: string) => api(`/results/${id}`, { method: 'DELETE', body: {} })
