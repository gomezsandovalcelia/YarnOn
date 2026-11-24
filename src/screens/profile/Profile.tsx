import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '../../components/AppHeader'
import { Avatar } from '../../components/Avatar'
import { IconButton } from '../../components/IconButton'
import { Button } from '../../components/Button'
import './Settings.css'
import { usePosts } from '../../data/PostsContext'
import { PostGrid } from '../../features/posts/PostGrid'
import { useDragScroll } from '../../hooks/useDragScroll'
import mapIcon from '../../assets/icons/map.svg'
import './Profile.css'

export function Profile() {
  const navigate = useNavigate()
  const { myPosts, profile: currentUser, lastDeleted, restorePost, storageError } = usePosts()
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  return (
    <div className="profile" ref={scrollRef}>
      <AppHeader active="perfil" />

      <section className="profile__info">
        <Avatar user={currentUser} size={93} />
        <div className="profile__details"><p className="text-title">{currentUser.name}</p><p className="profile__username text-body">{currentUser.username}</p>{currentUser.bio && <p>{currentUser.bio}</p>}{currentUser.level && <p className="text-caption">{currentUser.level}</p>}</div>
        <IconButton icon={mapIcon} size={24} label="Guía para principiantes" onClick={() => navigate('/app/perfil/guia')} />
      </section>

      {/* Cuadrícula en top 297 */}
      <div className="profile__actions">
        <Button size="block" variant="secondary" onClick={() => navigate('/app/perfil/ajustes')}>Editar perfil y ajustes</Button>
      </div>
      {storageError && <p className="profile__notice" role="alert">No se han podido guardar los cambios en el navegador. Libera espacio antes de cerrar.</p>}
      {lastDeleted && <div className="profile__notice" role="status">Publicación eliminada.<button onClick={() => restorePost(lastDeleted)}>Deshacer</button></div>}
      {myPosts.length === 0 && <p className="profile__notice">Todavía no tienes publicaciones.</p>}
      <div className="profile__grid">
        <PostGrid posts={myPosts} />
      </div>
    </div>
  )
}
