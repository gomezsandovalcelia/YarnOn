import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  currentUser,
  explorePosts as initialExplorePosts,
  initialRecents,
  initialSaved,
  myPosts as initialMyPosts,
  posts as initialFeedPosts,
  type Comment,
  type Post,
  type User,
} from './demo'

/** Campos que se pueden cambiar desde "Edita un proyecto" */
export type PostEdit = Partial<
  Pick<Post, 'title' | 'name' | 'description' | 'image' | 'imagePosition' | 'cardPosition' | 'files' | 'level' | 'material' | 'thickness' | 'needle'>
>

/** Datos del formulario "Añade un proyecto" */
export type NewPost = Pick<Post, 'name' | 'description' | 'image' | 'files' | 'level' | 'material' | 'thickness' | 'needle'>

type PostsState = {
  profile: User
  deleted: string[]
  liked: string[]
  /** Guardados, el más reciente primero */
  saved: string[]
  /** Publicaciones abiertas desde el buscador, la más reciente primero */
  recents: string[]
  /** Comentarios añadidos durante la demo, por publicación */
  extraComments: Record<string, Comment[]>
  /** Cambios hechos al editar tus publicaciones */
  edits: Record<string, PostEdit>
  /** Publicaciones creadas durante la demo (las más nuevas primero) */
  created: Post[]
  /** Ya se cargaron los guardados y recientes de ejemplo */
  seeded?: boolean
}

type PostsContextValue = {
  profile: User
  updateProfile: (profile: User) => void
  deletePost: (id: string) => void
  restorePost: (id: string) => void
  lastDeleted: string | null
  storageError: boolean
  /** Publicaciones del inicio */
  feedPosts: Post[]
  /** Publicaciones de tu perfil */
  myPosts: Post[]
  /** Todas las publicaciones visibles que encuentra el buscador */
  communityPosts: Post[]
  savedPosts: Post[]
  recentPosts: Post[]
  getPost: (id: string) => Post | undefined
  isMine: (post: Post) => boolean
  isLiked: (id: string) => boolean
  isSaved: (id: string) => boolean
  toggleLike: (id: string) => void
  toggleSave: (id: string) => void
  addRecent: (id: string) => void
  addComment: (postId: string, text: string) => void
  updatePost: (id: string, edit: PostEdit) => void
  /** Crea una publicación y devuelve su id */
  createPost: (data: NewPost) => string
}

const STORAGE_KEY = 'yarnon-demo-posts'
const MAX_RECENTS = 8
const emptyState: PostsState = { profile: currentUser, deleted: [], liked: [], saved: [], recents: [], extraComments: {}, edits: {}, created: [] }

function loadState(): PostsState {
  let state = emptyState
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) state = { ...emptyState, ...JSON.parse(raw) }
  } catch {
    /* sin almacenamiento */
  }
  // La primera vez se cargan los guardados y recientes del diseño
  if (!state.seeded) {
    state = {
      ...state,
      saved: [...state.saved, ...initialSaved.filter((id) => !state.saved.includes(id))],
      recents: initialRecents,
      seeded: true,
    }
  }
  return state
}

const PostsContext = createContext<PostsContextValue | null>(null)

/** Quita el id si está; si no, lo añade al principio */
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list])

export function PostsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PostsState>(loadState)
  const [lastDeleted, setLastDeleted] = useState<string | null>(null)
  const [storageError, setStorageError] = useState(false)
  // Compatibilidad con publicaciones y comentarios guardados antes de introducir ids.
  const owns = (user: User) => user.id ? user.id === currentUser.id : user.username === currentUser.username

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setStorageError(false)
    } catch {
      setStorageError(true)
      /* sin almacenamiento (o imagen demasiado grande): la demo funciona igual, solo no recuerda el estado */
    }
  }, [state])

  const resolve = (p: Post): Post => ({
    ...p,
    ...state.edits[p.id],
    author: owns(p.author) ? state.profile : p.author,
    comments: [...p.comments, ...(state.extraComments[p.id] ?? [])].map(c => ({ ...c, author: owns(c.author) ? state.profile : c.author })),
  })

  // Lo que publicas aparece arriba del todo, tanto en el inicio como en tu perfil
  const visible = (posts: Post[]) => posts.filter(p => !state.deleted.includes(p.id)).map(resolve)
  const created = visible(state.created)
  const feed = visible(initialFeedPosts)
  const explore = visible(initialExplorePosts)
  const feedPosts = [...created, ...feed]
  const myPosts = [...created, ...visible(initialMyPosts)]
  const all = [...feedPosts, ...myPosts.slice(created.length), ...explore]
  const getPost = (id: string) => all.find((p) => p.id === id)
  const byIds = (ids: string[]) => ids.map(getPost).filter((p): p is Post => p !== undefined)

  const value: PostsContextValue = {
    profile: state.profile,
    updateProfile: (profile) => setState(s => ({ ...s, profile: { ...profile, id: currentUser.id } })),
    storageError,
    lastDeleted,
    deletePost: (id) => {
      const post = getPost(id)
      if (!post || !owns(post.author)) return
      setState(s => ({ ...s, deleted: [...new Set([...s.deleted, id])] }))
      setLastDeleted(id)
    },
    restorePost: (id) => {
      setState(s => ({ ...s, deleted: s.deleted.filter(x => x !== id) }))
      setLastDeleted(null)
    },
    feedPosts,
    myPosts,
    communityPosts: all,
    savedPosts: byIds(state.saved),
    recentPosts: byIds(state.recents),
    getPost,
    isMine: (post) => owns(post.author),
    isLiked: (id) => state.liked.includes(id),
    isSaved: (id) => state.saved.includes(id),
    toggleLike: (id) => setState((s) => ({ ...s, liked: toggle(s.liked, id) })),
    toggleSave: (id) => setState((s) => ({ ...s, saved: toggle(s.saved, id) })),
    addRecent: (id) => setState((s) => ({ ...s, recents: [id, ...s.recents.filter((x) => x !== id)].slice(0, MAX_RECENTS) })),
    addComment: (postId, text) =>
      setState((s) => ({
        ...s,
        extraComments: {
          ...s.extraComments,
          [postId]: [...(s.extraComments[postId] ?? []), { id: `u${Date.now()}`, author: currentUser, text }],
        },
      })),
    updatePost: (id, edit) => {
      const post = getPost(id)
      if (post && owns(post.author)) setState((s) => ({ ...s, edits: { ...s.edits, [id]: { ...s.edits[id], ...edit } } }))
    },
    createPost: (data) => {
      const id = `nuevo-${Date.now()}`
      const post: Post = { ...data, id, title: data.name, author: currentUser, comments: [] }
      setState((s) => ({ ...s, created: [post, ...s.created] }))
      return id
    },
  }

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}

export function usePosts() {
  const ctx = useContext(PostsContext)
  if (!ctx) throw new Error('usePosts debe usarse dentro de <PostsProvider>')
  return ctx
}
