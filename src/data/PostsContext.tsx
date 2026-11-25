import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Comment, Post, User } from './demo'
import { useAuth } from './AuthContext'
import { api } from './api'
import { YarnLoader } from '../components/YarnLoader'

export type PostEdit = Partial<Pick<Post, 'title' | 'name' | 'description' | 'image' | 'imagePosition' | 'cardPosition' | 'files' | 'youtubeUrl' | 'attachments' | 'level' | 'material' | 'thickness' | 'needle'>>
export type NewPost = Pick<Post, 'name' | 'description' | 'image' | 'files' | 'youtubeUrl' | 'attachments' | 'level' | 'material' | 'thickness' | 'needle'>
type State = { posts: Post[]; saved: string[]; recents: string[] }
type Value = {
  profile: User; updateProfile: (profile: Partial<User>) => Promise<User>
  feedPosts: Post[]; myPosts: Post[]; communityPosts: Post[]; savedPosts: Post[]; recentPosts: Post[]
  getPost: (id: string) => Post | undefined; isMine: (post: Post) => boolean
  isSaved: (id: string) => boolean
  toggleSave: (id: string) => void; addRecent: (id: string) => void
  addComment: (id: string, text: string) => Promise<void>
  /** Comentarios a medias, por publicación. Solo en memoria: se pierden al salir o cambiar de cuenta */
  commentDrafts: Map<string, string>
  createPost: (data: NewPost) => Promise<string>; updatePost: (id: string, edit: PostEdit) => Promise<void>
  deletePost: (id: string) => Promise<void>; restorePost: (id: string) => void; lastDeleted: string | null
}
const Context = createContext<Value | null>(null)
const empty: State = { posts: [], saved: [], recents: [] }
export function PostsProvider({ children }: { children: ReactNode }) {
  const { user, updateProfile } = useAuth()
  const [state, setState] = useState<State>(empty)
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [lastDeleted, setLastDeleted] = useState<string | null>(null)
  const pending = useRef(new Set<string>())
  const wantedSaves = useRef(new Map<string, boolean>()).current
  const commentDrafts = useRef(new Map<string, string>()).current
  const load = async () => {
    setError(''); setLoading(true)
    try { setState(await api<State>('/state')); setReady(true) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])
  // El aviso de un error puntual se retira solo; el de la carga inicial no
  useEffect(() => {
    if (!error || !ready) return
    const t = setTimeout(() => setError(''), 8000)
    return () => clearTimeout(t)
  }, [error, ready])
  if (!user) return null
  const resolveUser = (author: User) => author.id === user.id ? user : author
  const all = state.posts.map(p => ({ ...p, author: resolveUser(p.author), comments: p.comments.map(c => ({ ...c, author: resolveUser(c.author) })) }))
  const getPost = (id: string) => all.find(p => p.id === id)
  const byIds = (ids: string[]) => ids.map(getPost).filter((p): p is Post => !!p)
  const put = (post: Post) => setState(s => ({ ...s, posts: s.posts.some(p => p.id === post.id) ? s.posts.map(p => p.id === post.id ? post : p) : [post, ...s.posts].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')) }))
  const act = async (key: string, action: () => Promise<void>) => {
    if (pending.current.has(key)) return
    pending.current.add(key); setError('')
    try { await action() } catch (e) { setError((e as Error).message) }
    finally { pending.current.delete(key) }
  }
  // Guardar se ve al momento y se confirma después; si falla, vuelve a como estaba
  const showSaved = (id: string, on: boolean) => setState(s => ({ ...s, saved: on ? [id, ...s.saved.filter(x => x !== id)] : s.saved.filter(x => x !== id) }))
  const toggleSave = (id: string) => {
    const running = wantedSaves.has(id)
    const next = !(wantedSaves.get(id) ?? state.saved.includes(id))
    wantedSaves.set(id, next)
    showSaved(id, next)
    if (!running) void syncSave(id, !next)
  }
  const syncSave = async (id: string, confirmed: boolean) => {
    setError('')
    try {
      // Si se vuelve a pulsar mientras tanto, se envía el último estado
      while (wantedSaves.get(id) !== confirmed) {
        const target = wantedSaves.get(id)!
        await api(`/posts/${id}/interaction`, { method: 'PUT', body: { saved: target } })
        confirmed = target
      }
    } catch (e) { showSaved(id, confirmed); setError((e as Error).message) }
    finally { wantedSaves.delete(id) }
  }
  const value: Value = {
    profile: user, updateProfile, feedPosts: all, communityPosts: all,
    myPosts: all.filter(p => p.author.id === user.id), savedPosts: byIds(state.saved), recentPosts: byIds(state.recents),
    getPost, isMine: p => p.author.id === user.id,
    isSaved: id => state.saved.includes(id),
    toggleSave,
    addRecent: id => { void act(`recent:${id}`, async () => {
      await api(`/posts/${id}/interaction`, { method: 'PUT', body: { viewed: true } })
      setState(s => ({ ...s, recents: [id, ...s.recents.filter(x => x !== id)].slice(0, 8) }))
    }) },
    createPost: async data => { const { post } = await api<{ post: Post }>('/posts', { method: 'POST', body: data }); put(post); return post.id },
    updatePost: async (id, edit) => { put((await api<{ post: Post }>(`/posts/${id}`, { method: 'PATCH', body: edit })).post) },
    deletePost: async id => {
      await api(`/posts/${id}`, { method: 'DELETE', body: {} })
      setLastDeleted(id)
      setState(s => ({ ...s, posts: s.posts.filter(p => p.id !== id) }))
    },
    restorePost: id => { void act(`restore:${id}`, async () => { put((await api<{ post: Post }>(`/posts/${id}/restore`, { method: 'POST', body: {} })).post); setLastDeleted(null) }) },
    lastDeleted, commentDrafts,
    addComment: async (id, text) => {
      const { comment } = await api<{ comment: Comment }>(`/posts/${id}/comments`, { method: 'POST', body: { text } })
      setState(s => ({ ...s, posts: s.posts.map(p => p.id === id ? { ...p, comments: [...p.comments, comment] } : p) }))
    },
  }
  if (loading) return <YarnLoader label="Cargando tus proyectos…" />
  if (!ready) return <div className="profile__notice" role="alert">{error}<button onClick={() => { void load() }}>Reintentar</button></div>
  return <Context.Provider value={value}>
    {error && <div className="api-notice" role="alert">{error}<button aria-label="Cerrar aviso" onClick={() => setError('')}>×</button></div>}
    {children}
  </Context.Provider>
}
export function usePosts() {
  const value = useContext(Context)
  if (!value) throw new Error('Falta PostsProvider')
  return value
}
