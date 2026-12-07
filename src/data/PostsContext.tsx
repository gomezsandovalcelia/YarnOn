import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Comment, Post, User } from './demo'
import { useAuth } from './AuthContext'
import { api } from './api'
import { YarnLoader } from '../components/YarnLoader'

export type PostEdit = Partial<Pick<Post, 'title' | 'name' | 'description' | 'image' | 'imagePosition' | 'cardPosition' | 'files' | 'youtubeUrl' | 'attachments' | 'pattern' | 'level' | 'material' | 'thickness' | 'needle'>> & { videoId?: string | null }
export type NewPost = Pick<Post, 'name' | 'description' | 'image' | 'files' | 'youtubeUrl' | 'attachments' | 'pattern' | 'level' | 'material' | 'thickness' | 'needle'> & { videoId?: string }
type State = { posts: Post[]; saved: string[]; recents: string[] }
type Value = {
  profile: User; updateProfile: (profile: Partial<User>) => Promise<User>
  feedPosts: Post[]; myPosts: Post[]; communityPosts: Post[]; savedPosts: Post[]; recentPosts: Post[]
  getPost: (id: string) => Post | undefined; isMine: (post: Post) => boolean
  isSaved: (id: string) => boolean
  toggleSave: (id: string) => void; addRecent: (id: string) => void
  addComment: (id: string, text: string) => Promise<void>
  /** Vuelve a pedir una publicación, con sus comentarios. Si falla, se queda como estaba */
  refreshPost: (id: string) => Promise<void>
  /** Comentarios a medias, por publicación. Solo en memoria: se pierden al salir o cambiar de cuenta */
  commentDrafts: Map<string, string>
  /** Envío en curso o último resultado, por publicación: sobrevive a cerrar el panel */
  commentStatus: Record<string, CommentStatus>
  createPost: (data: NewPost) => Promise<string>; updatePost: (id: string, edit: PostEdit) => Promise<void>
  deletePost: (id: string) => Promise<void>; restorePost: (id: string) => void; lastDeleted: string | null
}
export type CommentStatus = { busy: boolean; sent: boolean; error: string }
const Context = createContext<Value | null>(null)
const empty: State = { posts: [], saved: [], recents: [] }
export function PostsProvider({ children }: { children: ReactNode }) {
  const { user, updateProfile, entries } = useAuth()
  const [state, setState] = useState<State>(empty)
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [lastDeleted, setLastDeleted] = useState<string | null>(null)
  const pending = useRef(new Set<string>())
  const wantedSaves = useRef(new Map<string, boolean>()).current
  const commentDrafts = useRef(new Map<string, string>()).current
  const [commentStatus, setCommentStatus] = useState<Record<string, CommentStatus>>({})
  const load = async () => {
    setError(''); setLoading(true)
    try { setState(await api<State>('/state')); setReady(true) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  // También si la sesión caducó antes de cargar y se ha vuelto a entrar
  useEffect(() => { if (!ready) void load() }, [entries])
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
    const before = state.saved
    const running = wantedSaves.has(id)
    const next = !(wantedSaves.get(id) ?? state.saved.includes(id))
    wantedSaves.set(id, next)
    showSaved(id, next)
    if (!running) void syncSave(id, !next, before)
  }
  const syncSave = async (id: string, confirmed: boolean, before: string[]) => {
    setError('')
    try {
      // Si se vuelve a pulsar mientras tanto, se envía el último estado
      while (wantedSaves.get(id) !== confirmed) {
        const target = wantedSaves.get(id)!
        await api(`/posts/${id}/interaction`, { method: 'PUT', body: { saved: target } })
        confirmed = target
      }
    } catch (e) {
      const position = before.indexOf(id)
      if (confirmed && position >= 0) setState(s => { const rest = s.saved.filter(x => x !== id); return { ...s, saved: [...rest.slice(0, position), id, ...rest.slice(position)] } })
      else showSaved(id, confirmed)
      setError((e as Error).message)
    } finally { wantedSaves.delete(id) }
  }
  // Los propios no se pueden guardar: los que se guardaron antes no se enseñan, porque no habría cómo quitarlos
  const value: Value = {
    profile: user, updateProfile, feedPosts: all, communityPosts: all,
    myPosts: all.filter(p => p.author.id === user.id), savedPosts: byIds(state.saved).filter(p => p.author.id !== user.id), recentPosts: byIds(state.recents),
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
    lastDeleted, commentDrafts, commentStatus,
    refreshPost: async id => {
      const key = `refresh:${id}`
      if (pending.current.has(key)) return
      pending.current.add(key)
      try { put((await api<{ post: Post }>(`/posts/${id}`, { quiet: true })).post) } catch { /* sigue lo que había */ }
      finally { pending.current.delete(key) }
    },
    addComment: async (id, text) => {
      if (commentStatus[id]?.busy) return
      const status = (value: CommentStatus) => setCommentStatus(s => ({ ...s, [id]: value }))
      status({ busy: true, sent: false, error: '' })
      try {
        const { comment } = await api<{ comment: Comment }>(`/posts/${id}/comments`, { method: 'POST', body: { text } })
        setState(s => ({ ...s, posts: s.posts.map(p => p.id === id && !p.comments.some(c => c.id === comment.id) ? { ...p, comments: [...p.comments, comment] } : p) }))
        commentDrafts.delete(id)
        status({ busy: false, sent: true, error: '' })
      } catch (e) { status({ busy: false, sent: false, error: (e as Error).message }) }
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
