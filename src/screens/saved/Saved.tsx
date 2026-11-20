import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '../../components/IconButton'
import { usePosts } from '../../data/PostsContext'
import { PostGrid } from '../../features/posts/PostGrid'
import { useDragScroll } from '../../hooks/useDragScroll'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import './Saved.css'

export function Saved() {
  const navigate = useNavigate()
  const { savedPosts } = usePosts()
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  return (
    <div className="saved" ref={scrollRef}>
      <header className="saved__header">
        <IconButton className="saved__back" icon={chevronLeft} size={72} label="Volver" onClick={() => navigate(-1)} />
        <h1 className="saved__title text-h2">Guardados</h1>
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
