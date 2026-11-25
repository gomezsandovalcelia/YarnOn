import type { ReactNode } from 'react'
import { Avatar } from '../../components/Avatar'
import type { User } from '../../data/demo'

type ProfileHeroProps = {
  user: User
  label: string
  stats: [name: string, value: number][]
  children?: ReactNode
}

/** Cabecera de un perfil, propio o de otra persona. */
export function ProfileHero({ user, label, stats, children }: ProfileHeroProps) {
  return (
    <section className="profile__hero" aria-label={label}>
      <div className="profile__info">
        <Avatar user={user} size={80} />
        <div className="profile__details"><h1 className="text-h2">{user.name || user.username}</h1><p className="profile__username text-body">{user.username}</p>{user.level && <p className="text-caption">{user.level}</p>}</div>
        {children}
      </div>
      {user.bio && <p className="profile__bio text-body">{user.bio}</p>}
      <dl className="profile__stats">
        {stats.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  )
}
