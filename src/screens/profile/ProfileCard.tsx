import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { DateLabel } from '../../components/DateLabel'
import { IconButton } from '../../components/IconButton'
import { UserLink } from '../../components/UserLink'
import type { User } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { SaveButton } from '../../features/posts/SaveButton'
import editPencil from '../../assets/icons/edit-pencil.svg'
import './ProfileCard.css'

export type ProfileItem = {
  id: string
  date: string
  image: string
  imagePosition?: string
  /** Proyecto que se abre: el publicado o, en una versión, el original (puede haberse borrado) */
  project: { id: string; name: string; description: string; author?: User; available: boolean }
  /** Proyecto de otra persona que ha hecho la persona del perfil */
  isVersion: boolean
  editPath: string
}

type ProfileCardProps = {
  item: ProfileItem
  /** En tu perfil: lápiz de editar. En el de otra persona, guardar */
  own: boolean
}

/** Tarjeta de un perfil: igual para los proyectos publicados y las versiones, que llevan una etiqueta. */
export function ProfileCard({ item, own }: ProfileCardProps) {
  const navigate = useNavigate()
  const { profile } = usePosts()
  const { project } = item
  const canSave = !own && project.available && project.author?.id !== profile.id

  return (
    <article className="profile-card" data-reveal>
      <img
        className="profile-card__img project-photo"
        src={item.image}
        alt=""
        loading="lazy"
        style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined}
      />
      {item.isVersion && <span className="profile-card__mark text-caption">{own ? 'Mi versión' : 'Su versión'}</span>}
      <div className="profile-card__text">
        <h2 className="profile-card__title text-title">
          {/* El enlace cubre toda la tarjeta (::after) */}
          {project.available
            ? <Link className="profile-card__link" to={`/app/publicacion/${project.id}`} draggable={false}>{project.name}</Link>
            : project.name}
        </h2>
        {/* Aquí y no al final: en una versión parecería la fecha del proyecto original */}
        <DateLabel value={item.date} className="profile-card__date" />
        {project.description && <p className="profile-card__description">{project.description}</p>}
        {project.author
          ? <UserLink user={project.author} className="profile-card__author">
              <Avatar user={project.author} size={24} />
              <span>Proyecto de <strong className="profile-card__user">{project.author.username}</strong></span>
            </UserLink>
          : <p className="profile-card__author">El proyecto original ya no está disponible</p>}
      </div>
      {(own || canSave) && (
        <div className="profile-card__action">
          {own
            ? <IconButton icon={editPencil} size={24} label={`Editar ${item.isVersion ? 'tu foto de ' : ''}${project.name}`} onClick={() => navigate(item.editPath)} />
            : <SaveButton postId={project.id} size={24} />}
        </div>
      )}
    </article>
  )
}
