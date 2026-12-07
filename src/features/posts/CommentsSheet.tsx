import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { Avatar } from '../../components/Avatar'
import { DateLabel } from '../../components/DateLabel'
import { IconButton } from '../../components/IconButton'
import { UserLink } from '../../components/UserLink'
import { usePosts } from '../../data/PostsContext'
import { useDragScroll } from '../../hooks/useDragScroll'
import { smoothBehavior } from '../../utils/motion'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import './CommentsSheet.css'

type CommentsProps = {
  postId: string
  /** Para llevar el foco al campo desde fuera */
  inputRef: RefObject<HTMLInputElement | null>
}

/** Lista de comentarios y campo para escribir. */
export function Comments({ postId, inputRef }: CommentsProps) {
  const { getPost, addComment, commentDrafts, commentStatus } = usePosts()
  // El borrador sobrevive al cerrar el panel y al cambiar entre panel y columna
  const [text, setTextState] = useState(() => commentDrafts.get(postId) ?? '')
  const setText = (value: string) => {
    commentDrafts.set(postId, value)
    setTextState(value)
  }
  const { busy, sent, error } = commentStatus[postId] ?? { busy: false, sent: false, error: '' }
  // Mientras se envía no se puede escribir; al terminar, el borrador ya está vacío (o intacto si ha fallado)
  useEffect(() => {
    if (!busy) setTextState(commentDrafts.get(postId) ?? '')
  }, [busy])
  const listRef = useRef<HTMLDivElement>(null)
  useDragScroll(listRef)
  const post = getPost(postId)
  const count = post?.comments.length ?? 0

  // Al añadir un comentario, baja hasta el final de la lista
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: smoothBehavior() })
  }, [count])

  if (!post) return null

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || busy) return
    void addComment(post.id, text.trim())
  }

  const reply = (username: string) => {
    if (!busy && !text.startsWith(`${username} `)) setText(`${username} ${text}`)
    inputRef.current?.focus()
  }

  return (
    <>
      <div className="comments__list" ref={listRef}>
        {post.comments.length === 0 && <p className="comments__empty text-body">Todavía no hay comentarios. ¡Sé la primera persona en comentar!</p>}
        {post.comments.map((c) => (
          <div key={c.id} className={`comment${c.isReply ? ' comment--reply' : ''}`}>
            <UserLink user={c.author} className="comment__avatar"><Avatar user={c.author} size={45} /></UserLink>
            <div className="comment__body">
              <div className="comment__meta">
                <UserLink user={c.author} className="comment__username text-caption">{c.author.username}</UserLink>
                <DateLabel value={c.createdAt} />
              </div>
              <p className="comment__text text-boton">{c.text}</p>
              <button className="comment__reply text-caption" onClick={() => reply(c.author.username)}>
                Responder
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={onSubmit}>
        <p className="visually-hidden" role="status">{sent ? 'Comentario publicado.' : ''}</p>
        {error && <p className="form-error text-body" role="alert">{error}</p>}
        <input
          // No `disabled`: al enviar se perdería el foco
          readOnly={busy}
          aria-busy={busy}
          maxLength={2000}
          ref={inputRef}
          className="comments__input text-body"
          placeholder="Añadir comentario..."
          aria-label="Añadir comentario"
          value={text}
          onChange={(e) => setText(e.target.value)}
          enterKeyHint="send"
        />
      </form>
    </>
  )
}

type CommentsSheetProps = {
  postId: string
  onClose: () => void
}

/** Panel inferior con los comentarios de una publicación. */
export function CommentsSheet({ postId, onClose }: CommentsSheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { getPost } = usePosts()
  const exists = !!getPost(postId)

  // Modal nativo, como los filtros de Inicio: retiene el foco, se cierra con Escape y lo devuelve al botón
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [exists])

  if (!exists) return null

  return (
    <dialog
      ref={ref}
      className="comments"
      aria-label="Comentarios"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El contenido va en un <div>: solo el fondo tiene como destino el propio <dialog>
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="comments__panel">
        <IconButton icon={chevronLeft} size={24} label="Cerrar comentarios" className="comments__close" onClick={onClose} />
        <Comments postId={postId} inputRef={inputRef} />
      </div>
    </dialog>
  )
}
