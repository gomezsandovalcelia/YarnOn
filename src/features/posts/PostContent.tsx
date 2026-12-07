import type { ReactNode } from 'react'
import { Avatar } from '../../components/Avatar'
import { Badge } from '../../components/Badge'
import { DateLabel } from '../../components/DateLabel'
import { IconButton } from '../../components/IconButton'
import { UserLink } from '../../components/UserLink'
import type { Post } from '../../data/demo'
import { SaveButton } from './SaveButton'
import { PostVideo, useFeedVideo, VideoToggle } from './PostVideo'
import chat from '../../assets/icons/chat-circle.svg'
import editPencil from '../../assets/icons/edit-pencil.svg'
import trash from '../../assets/icons/trash.svg'
import './PostContent.css'

type PostContentProps = {
  post: Post
  /** Título bajo la foto; el detalle ya lo muestra en su propia cabecera. */
  heading?: ReactNode
  /** Nivel del título: en el detalle es el de la pantalla */
  headingLevel?: 'h1' | 'h2'
  /** Feed: solo el nivel del proyecto, arriba a la derecha (las etiquetas salen al desplegar la tarjeta). Sin resumir (detalle): todas las etiquetas abajo. */
  summary?: boolean
  onOpen?: () => void
  /** Solo en el detalle del móvil: en escritorio los comentarios ya están a la vista, y el feed únicamente lleva el botón de guardar */
  onComments?: () => void
  /** Solo en tus publicaciones: muestra el lápiz de editar */
  onEdit?: () => void
  onDelete?: () => void
  children?: ReactNode
}

type TagValues = Pick<Post, 'level' | 'material' | 'thickness' | 'needle'>

/** Etiquetas de una publicación (se omiten las vacías) */
export function PostBadges({ post }: { post: TagValues }) {
  return (
    <>
      {post.level && <Badge kind="nivel">{post.level}</Badge>}
      {post.material && <Badge kind="material">{post.material}</Badge>}
      {post.thickness && <Badge kind="grosor">{post.thickness}</Badge>}
      {post.needle && <Badge kind="aguja">{post.needle}</Badge>}
    </>
  )
}

/** Bloque de publicación: cabecera, foto, acciones, descripción y etiquetas. */
export function PostContent({ post, heading, headingLevel: Heading = 'h2', summary = false, onOpen, onComments, onEdit, onDelete, children }: PostContentProps) {
  const position = post.imagePosition ? { objectPosition: post.imagePosition } : undefined
  const playback = useFeedVideo(post.video?.url)
  // Con vídeo, se ve el vídeo y la foto hace de portada
  const image = post.video ? (
    <PostVideo post={{ ...post, video: post.video }} feed={summary ? playback : undefined} style={position} />
  ) : (
    <img className="post__image project-photo" src={post.image} alt={post.name} style={position} />
  )

  return (
    <article className={`post${summary ? ' post--summary' : ''}`} data-reveal={summary || undefined}>
      <header className="post__head">
        <div className="post__byline">
          <UserLink user={post.author} className="post__author">
            <Avatar user={post.author} size={36} />
            <span className="post__username text-boton">{post.author.username}</span>
          </UserLink>
          <DateLabel value={post.createdAt} className="post__date" />
        </div>
        {summary && post.level && <span className="post__level">{post.level}</span>}
      </header>

      {onOpen ? (
        <button className="post__image-button" onClick={onOpen} aria-label={`Ver ${post.name}`}>
          {image}
        </button>
      ) : (
        image
      )}

      {summary && post.video && <VideoToggle paused={playback.paused} onToggle={playback.toggle} />}
      {summary && <SaveButton postId={post.id} size={26} className="post__save" />}

      <div className="post__main">
        {!summary && (
          <div className="post__actions">
            <div className="post__actions-main">
              {onComments && <IconButton icon={chat} size={26} label="Comentarios" onClick={onComments} />}
            </div>
            <div className="post__actions-main">
              {onEdit && <IconButton icon={editPencil} size={26} label="Editar publicación" onClick={onEdit} />}
              {onDelete && <IconButton icon={trash} size={26} label="Eliminar publicación" onClick={onDelete} />}
              <SaveButton postId={post.id} size={26} />
            </div>
          </div>
        )}

        <div className="post__body">
          {heading && <Heading className="post__heading text-title">{heading}</Heading>}
          {post.description && <p className="post__description text-body">{post.description}</p>}
        </div>

        <div className="post__badges">
          <PostBadges post={post} />
        </div>

        {children}
      </div>
    </article>
  )
}
