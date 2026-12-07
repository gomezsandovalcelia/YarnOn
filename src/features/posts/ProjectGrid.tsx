import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { DateLabel } from '../../components/DateLabel'
import { UserLink } from '../../components/UserLink'
import type { Post } from '../../data/demo'
import { SaveButton } from './SaveButton'
import { VideoMark } from './VideoMark'
import './ProjectGrid.css'

type ProjectGridProps = {
  posts: Post[]
  onOpen?: (id: string) => void
}

function ProjectCard({ post, onOpen }: { post: Post; onOpen?: (id: string) => void }) {
  const position = post.cardPosition || post.imagePosition

  return (
    <article className="project-card" data-reveal>
      <div className="project-card__media">
        <img
          className="project-card__img project-photo"
          src={post.image}
          alt=""
          loading="lazy"
          style={position ? { objectPosition: position } : undefined}
        />
        {post.video && <VideoMark />}
      </div>

      <div className="project-card__caption">
        <div className="project-card__text">
          <h2 className="project-card__title text-title">
            {/* El enlace cubre toda la tarjeta (::after) */}
            <Link className="project-card__link" to={`/app/publicacion/${post.id}`} draggable={false} onClick={() => onOpen?.(post.id)}>
              {post.title}
            </Link>
          </h2>
          <UserLink user={post.author} className="project-card__author">
            <Avatar user={post.author} size={24} />
            <span className="project-card__username">{post.author.username}</span>
          </UserLink>
          <DateLabel value={post.createdAt} className="project-card__date" />
        </div>
        <SaveButton postId={post.id} size={24} className="project-card__save" />
      </div>
    </article>
  )
}

/** Cuadrícula de proyectos para pantallas anchas: fotos cuadradas en filas alineadas. */
export function ProjectGrid({ posts, onOpen }: ProjectGridProps) {
  return (
    <div className="project-grid">
      {posts.map((post) => (
        <ProjectCard key={post.id} post={post} onOpen={onOpen} />
      ))}
    </div>
  )
}
