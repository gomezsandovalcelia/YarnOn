import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePosts } from '../data/PostsContext'
import type { User } from '../data/demo'
import './UserLink.css'

type UserLinkProps = {
  user: User
  className?: string
  children: ReactNode
}

/** Enlace al perfil de una persona (al tuyo, si eres tú). */
export function UserLink({ user, className = '', children }: UserLinkProps) {
  const { profile } = usePosts()
  return (
    <Link className={`user-link ${className}`} to={user.id === profile.id ? '/app/perfil' : `/app/usuario/${user.id}`} draggable={false}>
      {children}
    </Link>
  )
}
