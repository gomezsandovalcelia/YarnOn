import { useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { usePosts } from '../../data/PostsContext'
import { PostGrid } from '../../features/posts/PostGrid'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useReveal } from '../../hooks/useReveal'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import './Saved.css'

export function Saved() {
  const { savedPosts } = usePosts()
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  const restored = useScrollMemory(scrollRef, useLocation().key)
  useReveal(scrollRef, { skipInitial: restored })

  return (
    <div className="saved" data-tab-scroll ref={scrollRef}>
      <header className="saved__header">
        <h1 className="saved__title text-h2">Guardados</h1>
        <p className="saved__count text-body">{savedPosts.length} {savedPosts.length === 1 ? 'proyecto guardado' : 'proyectos guardados'}</p>
      </header>

      {savedPosts.length > 0 ? (
        <PostGrid posts={savedPosts} />
      ) : (
        <p className="saved__empty text-body">
          Todavía no has guardado nada.
          <br />
          Pulsa el marcador de una publicación para guardarla aquí.
        </p>
      )}
    </div>
  )
}
