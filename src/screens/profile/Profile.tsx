import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppHeader } from '../../components/AppHeader'
import { Avatar } from '../../components/Avatar'
import { IconButton } from '../../components/IconButton'
import { currentUser } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { PostGrid } from '../../features/posts/PostGrid'
import { useDragScroll } from '../../hooks/useDragScroll'
import mapIcon from '../../assets/icons/map.svg'
import './Profile.css'

export function Profile() {
  const navigate = useNavigate()
  const { myPosts } = usePosts()
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  return (
    <div className="profile" ref={scrollRef}>
      <AppHeader active="perfil" />

      <section className="profile__info">
        <Avatar user={currentUser} size={93} />
        <p className="profile__username text-title">{currentUser.username}</p>
        <IconButton icon={mapIcon} size={24} label="Guía para principiantes" onClick={() => navigate('/app/perfil/guia')} />
      </section>

      {/* Cuadrícula en top 297 */}
      <div className="profile__grid">
        <PostGrid posts={myPosts} />
      </div>
    </div>
  )
}
