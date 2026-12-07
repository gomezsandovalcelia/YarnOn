import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { User } from './demo'
import { api } from './api'
import { useAuth } from './AuthContext'

/** Algo que ha hecho otra persona en un proyecto o una duda tuya */
export type Notification = {
  id: string
  type: 'answer' | 'comment' | 'question' | 'result'
  createdAt: string
  unread: boolean
  author: User
  /** Principio del texto; vacío en una foto sin nota */
  text: string
  project: { id: string; name: string }
  /** En dudas y respuestas */
  questionId?: string
  /** En una respuesta: la duda es tuya (si no, es de un proyecto tuyo) */
  asked?: boolean
  result?: { id: string; image: string }
}

const EVERY = 60_000

type Value = { count: number; refresh: () => Promise<void>; markSeen: (until: string) => Promise<void> }
const Context = createContext<Value | null>(null)

/** Número de notificaciones nuevas. Se actualiza cada minuto con la app a la vista y al volver a ella. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0)
  const { entries } = useAuth()
  // Al marcarlas como vistas, una consulta que estaba en camino ya no vale
  const version = useRef(0)

  const refresh = useCallback(async () => {
    const current = ++version.current
    // Es un aviso: si falla se queda como estaba, y no interrumpe con la sesión caducada
    try {
      const data = await api<{ count: number }>('/account/notifications/count', { quiet: true })
      if (current === version.current) setCount(data.count)
    } catch { /* se repite en la siguiente */ }
  }, [])

  useEffect(() => {
    let last = Date.now()
    const check = () => {
      if (document.hidden || Date.now() - last < EVERY / 2) return
      last = Date.now()
      void refresh()
    }
    void refresh()
    const timer = setInterval(check, EVERY)
    document.addEventListener('visibilitychange', check)
    return () => {
      version.current++
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [refresh, entries])

  const markSeen = useCallback(async (until: string) => {
    await api('/account/notifications/seen', { method: 'PUT', body: { until } })
    await refresh()
  }, [refresh])

  return <Context.Provider value={{ count, refresh, markSeen }}>{children}</Context.Provider>
}

export function useNotifications() {
  const value = useContext(Context)
  if (!value) throw new Error('Falta NotificationsProvider')
  return value
}

export const archiveNotification = (id: string, archived: boolean) => api(`/account/notifications/${encodeURIComponent(id)}/archived`, { method: 'PUT', body: { archived } })

/** «Notificaciones» o «Notificaciones, 3 nuevas» */
export const notificationsLabel = (count: number) => (count === 0 ? 'Notificaciones' : `Notificaciones, ${count === 1 ? '1 nueva' : `${count > 99 ? 'más de 99' : count} nuevas`}`)
