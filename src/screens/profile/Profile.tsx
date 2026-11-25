import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconButton } from '../../components/IconButton'
import { Button } from '../../components/Button'
import './Settings.css'
import { usePosts } from '../../data/PostsContext'
import { useAuth } from '../../data/AuthContext'
import { useResults } from '../../data/results'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useReveal } from '../../hooks/useReveal'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import mapIcon from '../../assets/icons/map.svg'
import { ProfileHero } from './ProfileHero'
import { ProfileProjects } from './ProfileProjects'
import './Profile.css'

export function Profile() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const { myPosts, savedPosts, profile: currentUser, lastDeleted, restorePost } = usePosts()
  const made = useResults(`/users/${currentUser.id}/results`)
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  const restored = useScrollMemory(scrollRef, useLocation().key)
  useReveal(scrollRef, { skipInitial: restored })

  return (
    <div className="profile" data-tab-scroll ref={scrollRef}>
      <ProfileHero user={currentUser} label="Tu perfil" stats={[['Publicaciones', myPosts.length], ['Hechos', made.total], ['Guardados', savedPosts.length]]}>
        <IconButton icon={mapIcon} size={24} label="Guía para principiantes" className="profile__guide" onClick={() => navigate('/app/perfil/guia')} />
      </ProfileHero>

      <div className="profile__actions">
        <Button size="block" variant="secondary" onClick={() => navigate('/app/perfil/ajustes')}>Editar perfil y ajustes</Button>
        <Button size="block" variant="ghost" onClick={() => navigate('/app/patrones')}>Cómo leer patrones</Button>
      </div>
      {lastDeleted && <div className="profile__notice" role="status">Publicación eliminada.<button onClick={() => restorePost(lastDeleted)}>Deshacer</button></div>}
      <ProfileProjects posts={myPosts} made={made} own />

      <div className="profile__logout">
        <Button type="button" size="block" variant="ghost" disabled={loggingOut} onClick={async () => {
          if (loggingOut) return
          setLoggingOut(true)
          setLogoutError('')
          try {
            await logout()
            navigate('/app/login', { replace: true })
          } catch {
            setLogoutError('No se pudo cerrar sesión. Inténtalo de nuevo.')
            setLoggingOut(false)
          }
        }}>{loggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</Button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </div>
  )
}
