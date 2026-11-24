import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { AppHeader } from '../../components/AppHeader'
import { usePosts } from '../../data/PostsContext'
import { useDragScroll } from '../../hooks/useDragScroll'
import { PostContent } from '../../features/posts/PostContent'
import { CommentsSheet } from '../../features/posts/CommentsSheet'
import search from '../../assets/icons/search.svg'
import './Home.css'

// Recuerda dónde estaba el scroll al volver de una publicación
let savedScroll = 0

export function Home() {
  const navigate = useNavigate()
  const { feedPosts: posts } = usePosts()
  const [params, setParams] = useSearchParams()
  const feedRef = useRef<HTMLDivElement>(null)
  useDragScroll(feedRef)

  const commentsFor = params.get('comentarios')

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = savedScroll
  }, [])

  return (
    <div className="home">
      <AppHeader active="inicio" onLogoClick={() => feedRef.current?.scrollTo({ top: 0, behavior: 'smooth' })} />

      {/* Al pulsar el buscador se abre la pantalla "Buscar" */}
      <button className="home__search text-body" onClick={() => navigate('/app/buscar')}>
        <span>Buscar...</span>
        <img src={search} alt="" width={24} height={24} />
      </button>

      <div className="home__feed" ref={feedRef} onScroll={(e) => (savedScroll = e.currentTarget.scrollTop)}>
        <div className="home__feed-inner">
          {posts.length === 0 && <p className="profile__notice">Todavía no hay publicaciones. ¡Comparte tu primer proyecto!</p>}
          {posts.map((post) => (
            <PostContent
              key={post.id}
              post={post}
              heading={post.title}
              onOpen={() => navigate(`/app/publicacion/${post.id}`)}
              onComments={() => setParams({ comentarios: post.id })}
            />
          ))}
          <div className="home__spacer" />
        </div>
      </div>

      <Button size="block" className="home__add" onClick={() => navigate('/app/publicar')}>
        Añadir una publicación
      </Button>

      {commentsFor && <CommentsSheet postId={commentsFor} onClose={() => setParams({})} />}
    </div>
  )
}
