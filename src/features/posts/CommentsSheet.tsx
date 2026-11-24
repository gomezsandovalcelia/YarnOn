import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Avatar } from '../../components/Avatar'
import { IconButton } from '../../components/IconButton'
import { usePosts } from '../../data/PostsContext'
import { useDragScroll } from '../../hooks/useDragScroll'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import './CommentsSheet.css'

type CommentsSheetProps = {
  postId: string
  onClose: () => void
}

/** Panel inferior con los comentarios de una publicación. */
export function CommentsSheet({ postId, onClose }: CommentsSheetProps) {
  const { getPost, addComment } = usePosts()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  useDragScroll(listRef)
  const post = getPost(postId)
  const count = post?.comments.length ?? 0

  // Al añadir un comentario, baja hasta el final de la lista
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [count])

  if (!post) return null

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || busy) return
    setBusy(true); setError('')
    try { await addComment(post.id, text.trim()); setText('') }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  const reply = (username: string) => {
    setText(`${username} `)
    inputRef.current?.focus()
  }

  return (
    <>
      <div className="comments-backdrop" onClick={onClose} />
      <section className="comments" aria-label="Comentarios">
        <IconButton icon={chevronLeft} size={24} label="Cerrar comentarios" onClick={onClose} />

        <div className="comments__list" ref={listRef}>
          {post.comments.length === 0 && <p className="comments__empty text-body">Todavía no hay comentarios. ¡Sé la primera persona en comentar!</p>}
          {post.comments.map((c) => (
            <div key={c.id} className={`comment${c.isReply ? ' comment--reply' : ''}`}>
              <Avatar user={c.author} size={45} />
              <div className="comment__body">
                <span className="text-caption">{c.author.username}</span>
                <p className="comment__text text-boton">{c.text}</p>
                <button className="comment__reply text-caption" onClick={() => reply(c.author.username)}>
                  Responder
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={onSubmit}>
          {error && <p role="alert">{error}</p>}
          <input
            disabled={busy}
            maxLength={2000}
            ref={inputRef}
            className="comments__input text-body"
            placeholder="Añadir comentario..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            enterKeyHint="send"
          />
        </form>
      </section>
    </>
  )
}
