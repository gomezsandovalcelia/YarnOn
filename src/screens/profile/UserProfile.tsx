import { useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ScreenHeader } from '../../components/ScreenHeader'
import { YarnLoader } from '../../components/YarnLoader'
import { api } from '../../data/api'
import type { User } from '../../data/demo'
import { useAuth } from '../../data/AuthContext'
import { usePosts } from '../../data/PostsContext'
import { useResults } from '../../data/results'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useReveal } from '../../hooks/useReveal'
import { ProfileHero } from './ProfileHero'
import { ProfileProjects } from './ProfileProjects'
import './Profile.css'

/** Perfil público de otra persona. */
export function UserProfile() {
  const { id = '' } = useParams()
  const { profile } = usePosts()
  if (id === profile.id) return <Navigate to="/app/perfil" replace />
  return <PublicProfile key={id} id={id} />
}

function PublicProfile({ id }: { id: string }) {
  const { communityPosts } = usePosts()
  const { entries } = useAuth()
  const made = useResults(`/users/${id}/results`)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  useReveal(scrollRef)
  const posts = communityPosts.filter(p => p.author.id === id)

  useEffect(() => {
    let active = true
    setError('')
    api<{ user: User }>(`/users/${id}`).then(data => { if (active) setUser(data.user) }, e => { if (active) setError((e as Error).message) })
    return () => { active = false }
  }, [id, entries])

  const goBack = useGoBack()

  return (
    <div className="profile profile--public" ref={scrollRef}>
      <ScreenHeader title="Perfil" onBack={goBack} />
      {error && <p className="profile__notice" role="alert">{error}</p>}
      {!user && !error && <YarnLoader label="Cargando perfil…" />}
      {user && <>
        <ProfileHero user={user} label={`Perfil de ${user.username}`} stats={[['Publicaciones', posts.length], ['Hechos', made.total]]} />
        <ProfileProjects posts={posts} made={made} />
      </>}
    </div>
  )
}
