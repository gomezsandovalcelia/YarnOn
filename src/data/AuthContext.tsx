import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { User } from './demo'
import { api, setActiveUser } from './api'
import { NotificationsProvider } from './NotificationsContext'
import { PostsProvider } from './PostsContext'
import { SessionDialog } from '../components/SessionDialog'
import { YarnLoader } from '../components/YarnLoader'

export type Account = User & { id: string; email: string }
type Registration = { name: string; username: string; email: string; password: string }
type AuthValue = {
  user: Account | null; loading: boolean; error: string; retry: () => void
  login: (email: string, password: string) => Promise<void>
  register: (data: Registration) => Promise<void>
  logout: () => Promise<void>
  /** La sesión ya no vale: ha caducado o en otra pestaña se ha entrado con otra cuenta */
  interrupted: 'expired' | 'changed' | null
  /** Deja la cuenta en esta pestaña, cuando la sesión ya no existe */
  leave: () => void
  /** Ha salido a propósito: al volver a entrar no se le lleva a la pantalla que dejó */
  signedOut: boolean
  /** Cambia cada vez que se entra: sirve para repetir lo que falló con la sesión caducada */
  entries: number
  updateProfile: (profile: Partial<User>) => Promise<Account>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
}
const Context = createContext<AuthValue | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<Account | null>(null)
  const [interrupted, setInterrupted] = useState<'expired' | 'changed' | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  const [entries, setEntries] = useState(0)
  const setUser = (next: Account | null) => {
    setActiveUser(next?.id ?? null)
    setInterrupted(null)
    setUserState(next)
  }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const refresh = async () => {
    setLoading(true); setError('')
    try { setUser((await api<{ user: Account | null }>('/auth/me')).user) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => {
    void refresh()
    // La pantalla se conserva: SessionDialog pide entrar de nuevo sin perder lo escrito
    const expire = () => setInterrupted('expired')
    const change = () => setInterrupted('changed')
    window.addEventListener('yarnon-session-expired', expire)
    window.addEventListener('yarnon-account-changed', change)
    return () => {
      window.removeEventListener('yarnon-session-expired', expire)
      window.removeEventListener('yarnon-account-changed', change)
    }
  }, [])
  const authenticate = async (path: string, body: unknown) => {
    const data = await api<{ user: Account }>(path, { method: 'POST', body })
    setError(''); setSignedOut(false); setUser(data.user); setEntries(n => n + 1)
  }
  return <Context.Provider value={{ user, loading, error, retry: () => { void refresh() },
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: data => authenticate('/auth/register', data),
    logout: async () => { await api('/auth/logout', { method: 'POST', body: {} }); setSignedOut(true); setUser(null) },
    interrupted, signedOut, entries, leave: () => { setSignedOut(true); setUser(null) },
    updateProfile: async profile => { const { user } = await api<{ user: Account }>('/account/profile', { method: 'PATCH', body: profile }); setUser(user); return user },
    changePassword: async (currentPassword, newPassword) => { await api('/account/password', { method: 'POST', body: { currentPassword, newPassword } }) },
  }}>{children}</Context.Provider>
}
export function useAuth() {
  const value = useContext(Context)
  if (!value) throw new Error('Falta AuthProvider')
  return value
}
export function RequireAuth() {
  const { user, loading, error, retry, interrupted, signedOut } = useAuth()
  const { pathname, search } = useLocation()
  if (loading) return <YarnLoader label="Comprobando sesión…" />
  if (error) return <div className="profile__notice" role="alert">{error}<button onClick={retry}>Reintentar</button></div>
  if (!user) return <Navigate to="/app/login" replace state={signedOut ? undefined : { from: pathname + search }} />
  return (
    <>
      <PostsProvider key={user.id}><NotificationsProvider><Outlet /></NotificationsProvider></PostsProvider>
      {interrupted && <SessionDialog key={interrupted} />}
    </>
  )
}

/** Pantalla privada a la que se quería ir antes de entrar; si no, Inicio */
export function useDestination() {
  const from = (useLocation().state as { from?: unknown } | null)?.from
  return typeof from === 'string' && from.startsWith('/app/') ? from : '/app/inicio'
}

/** Bienvenida, registro y acceso: con la sesión ya abierta no tienen sentido. */
export function GuestOnly() {
  const { user, loading } = useAuth()
  const destination = useDestination()
  // Si entra o se registra desde aquí, es esa pantalla la que decide adónde ir
  const guest = useRef(false)
  if (loading) return <YarnLoader label="Comprobando sesión…" />
  if (!user) guest.current = true
  return user && !guest.current ? <Navigate to={destination} replace /> : <Outlet />
}
