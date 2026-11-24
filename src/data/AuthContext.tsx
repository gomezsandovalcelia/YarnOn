import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import type { User } from './demo'
import { api } from './api'
import { PostsProvider } from './PostsContext'

export type Account = User & { id: string; email: string }
type Registration = { name: string; username: string; email: string; password: string }
type AuthValue = {
  user: Account | null; loading: boolean; error: string; retry: () => void
  login: (email: string, password: string) => Promise<void>
  register: (data: Registration) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (profile: User) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
}
const Context = createContext<AuthValue | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null)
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
    const expire = () => setUser(null)
    window.addEventListener('yarnon-session-expired', expire)
    return () => window.removeEventListener('yarnon-session-expired', expire)
  }, [])
  const authenticate = async (path: string, body: unknown) => {
    const data = await api<{ user: Account }>(path, { method: 'POST', body })
    setError(''); setUser(data.user)
  }
  return <Context.Provider value={{ user, loading, error, retry: () => { void refresh() },
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: data => authenticate('/auth/register', data),
    logout: async () => { await api('/auth/logout', { method: 'POST', body: {} }); setUser(null) },
    updateProfile: async profile => { setUser((await api<{ user: Account }>('/account/profile', { method: 'PATCH', body: profile })).user) },
    changePassword: async (currentPassword, newPassword) => { await api('/account/password', { method: 'POST', body: { currentPassword, newPassword } }) },
  }}>{children}</Context.Provider>
}
export function useAuth() {
  const value = useContext(Context)
  if (!value) throw new Error('Falta AuthProvider')
  return value
}
export function RequireAuth() {
  const { user, loading, error, retry } = useAuth()
  if (loading) return <p className="profile__notice" role="status">Comprobando sesión…</p>
  if (error) return <div className="profile__notice" role="alert">{error}<button onClick={retry}>Reintentar</button></div>
  if (!user) return <Navigate to="/app/login" replace />
  return <PostsProvider key={user.id}><Outlet /></PostsProvider>
}
