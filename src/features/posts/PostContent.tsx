import type { ReactNode } from 'react'
import { Avatar } from '../../components/Avatar'
import { Badge } from '../../components/Badge'
import { IconButton } from '../../components/IconButton'
import { usePosts } from '../../data/PostsContext'
import type { Post } from '../../data/demo'
import heart from '../../assets/icons/heart.svg'
import heartFilled from '../../assets/icons/heart-filled.svg'
import chat from '../../assets/icons/chat-circle.svg'
import bookmark from '../../assets/icons/bookmark.svg'
import bookmarkFilled from '../../assets/icons/bookmark-filled.svg'
import editPencil from '../../assets/icons/edit-pencil.svg'
import trash from '../../assets/icons/trash.svg'
import './PostContent.css'

type PostContentProps = {
  post: Post
  /** Texto grande junto al avatar: título en el feed, usuario en el detalle */
  heading: ReactNode
  onOpen?: () => void
  onComments: () => void
  /** Solo en tus publicaciones: muestra el lápiz de editar */
  onEdit?: () => void
  onDelete?: () => void
  managing?: boolean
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
export function PostContent({ post, heading, onOpen, onComments, onEdit, onDelete, managing = false, children }: PostContentProps) {
  const { isLiked, isSaved, toggleLike, toggleSave } = usePosts()
  const liked = isLiked(post.id)
  const saved = isSaved(post.id)

  const image = (
    <img
      className="post__image"
      src={post.image}
      alt={post.name}
      style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
    />
  )

  return (
    <article className="post">
      <header className="post__head">
        <h2 className="post__heading text-h2">{heading}</h2>
        <Avatar user={post.author} size={43} />
      </header>

      {onOpen ? (
        <button className="post__image-button" onClick={onOpen} aria-label={`Ver ${post.name}`}>
          {image}
        </button>
      ) : (
        image
      )}

      <div className="post__actions">
        <div className="post__actions-main">
          <IconButton
            icon={liked ? heartFilled : heart}
            size={34}
            label={liked ? 'Quitar me gusta' : 'Me gusta'}
            aria-pressed={liked}
            className={liked ? 'post__pop' : undefined}
            onClick={() => toggleLike(post.id)}
          />
          <IconButton icon={chat} size={34} label="Comentarios" onClick={onComments} />
        </div>
        <div className="post__actions-main">
          {onEdit && <IconButton icon={editPencil} size={28} label="Editar publicación" disabled={managing} onClick={onEdit} />}
          {onDelete && <IconButton icon={trash} size={28} label="Eliminar publicación" disabled={managing} onClick={onDelete} />}
          <IconButton
            icon={saved ? bookmarkFilled : bookmark}
            size={34}
            label={saved ? 'Quitar de guardados' : 'Guardar'}
            aria-pressed={saved}
            className={saved ? 'post__pop' : undefined}
            onClick={() => toggleSave(post.id)}
          />
        </div>
      </div>

      <p className="post__description text-body">{post.description}</p>

      <div className="post__badges">
        <PostBadges post={post} />
      </div>

      {children}
    </article>
  )
}
