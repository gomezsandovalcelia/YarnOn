import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconButton } from '../../components/IconButton'
import { Button } from '../../components/Button'
import './Settings.css'
import { usePosts } from '../../data/PostsContext'
import { useAuth } from '../../data/AuthContext'
import { useQuestionNews } from '../../data/questions'
import { useResults } from '../../data/results'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useReveal } from '../../hooks/useReveal'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import mapIcon from '../../assets/icons/map.svg'
import settingsIcon from '../../assets/icons/settings.svg'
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
  const { received, asked } = useQuestionNews()
  const news = received + asked
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  const restored = useScrollMemory(scrollRef, useLocation().key)
  useReveal(scrollRef, { skipInitial: restored })

  return (
    <div className="profile" data-tab-scroll ref={scrollRef}>
      <ProfileHero user={currentUser} label="Tu perfil" stats={[['Publicaciones', myPosts.length], ['Hechos', made.total], ['Guardados', savedPosts.length]]}>
        <div className="profile__tools">
          <IconButton icon={mapIcon} size={24} label="Guía para principiantes" className="profile__tool" onClick={() => navigate('/app/perfil/guia')} />
          <IconButton icon={settingsIcon} size={24} label="Editar perfil y ajustes" className="profile__tool" onClick={() => navigate('/app/perfil/ajustes')} />
        </div>
      </ProfileHero>

      <div className="profile__actions">
        {/* Si solo hay novedades en las hechas, se abre por ahí */}
        <Button size="block" variant="secondary" onClick={() => navigate(`/app/perfil/dudas${asked && !received ? '?ver=hechas' : ''}`)}>Mis dudas{news > 0 && ` (${news === 1 ? '1 novedad' : `${news} novedades`})`}</Button>
        <Button size="block" variant="secondary" onClick={() => navigate('/app/patrones')}>Cómo leer patrones</Button>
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
