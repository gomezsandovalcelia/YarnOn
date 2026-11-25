import type { Post } from '../../data/demo'
import type { Results } from '../../data/results'
import { ProfileCard, type ProfileItem } from './ProfileCard'
import './ProfileProjects.css'

type ProfileProjectsProps = {
  posts: Post[]
  made: Results
  /** Tu perfil: textos en primera persona y lápiz de editar */
  own?: boolean
}

/** Proyectos de un perfil, por fecha: los publicados y los de otras personas que ha hecho. */
export function ProfileProjects({ posts, made, own = false }: ProfileProjectsProps) {
  const { results, loading, error, more } = made
  const ready = !loading || results.length > 0
  // Si quedan resultados por cargar, lo anterior al último espera: si no, aparecerían por en medio
  const limit = more ? results[results.length - 1].createdAt : ''
  const shown = posts.filter(p => (p.createdAt ?? '') >= limit)
  const items: ProfileItem[] = [
    ...shown.map(p => ({
      id: p.id, date: p.createdAt ?? '', image: p.image, imagePosition: p.cardPosition || p.imagePosition, isVersion: false,
      project: { id: p.id, name: p.name, description: p.description, author: p.author, available: true },
      editPath: `/app/publicacion/${p.id}/editar`,
    })),
    ...results.map(r => ({ id: r.id, date: r.createdAt, image: r.image, isVersion: true, project: r.project, editPath: `/app/resultado/${r.id}` })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="profile__grid">
      <h2 className="profile__projects-title text-title">{own ? 'Mis proyectos' : 'Proyectos'}</h2>
      {!ready && <p className="profile__notice" role="status">Cargando…</p>}
      {ready && !error && items.length === 0 && <p className="profile__notice">{own ? 'Todavía no tienes publicaciones.' : 'Todavía no tiene publicaciones.'}</p>}
      {ready && items.length > 0 && (
        <div className="profile__cards">{items.map(item => <ProfileCard key={item.id} item={item} own={own} />)}</div>
      )}
      {error && <p className="profile__notice" role="alert">{error}</p>}
      {ready && (more || error) && <button className="profile__more text-body" disabled={loading} onClick={() => void made.loadMore()}>{loading ? 'Cargando…' : error ? 'Reintentar' : 'Ver más'}</button>}
    </div>
  )
}
