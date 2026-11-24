import { useEffect, useRef, useState } from 'react'
import { useDragScroll } from '../../hooks/useDragScroll'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { IconButton } from '../../components/IconButton'
import { usePosts } from '../../data/PostsContext'
import { PostContent } from '../../features/posts/PostContent'
import { CommentsSheet } from '../../features/posts/CommentsSheet'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import play from '../../assets/icons/play.svg'
import './PostDetail.css'
import { youtubeId } from '../../../shared/youtube.mjs'

export function PostDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getPost, isMine, deletePost } = usePosts()
  const [params, setParams] = useSearchParams()
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const deleting = useRef(false)
  useDragScroll(scrollRef)
  const post = getPost(id)

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(false), 2200)
    return () => clearTimeout(t)
  }, [notice])

  if (!post) return <Navigate to={deleting.current ? '/app/perfil' : '/app/inicio'} replace />

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/app/inicio')
  }

  const onPlay = () => (post.video?.url ? setPlaying(true) : setNotice(true))
  const youtube = youtubeId(post.youtubeUrl ?? '')
  const onDelete = async () => {
    if (busy || !isMine(post)) return
    if (!window.confirm('¿Eliminar esta publicación? Podrás deshacerlo desde tu perfil.')) return
    deleting.current = true
    setBusy(true); setError('')
    try { await deletePost(post.id) }
    catch (e) { deleting.current = false; setError((e as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <div className="detail">
      <div className="detail__scroll" ref={scrollRef}>
        <header className="detail__header">
          <IconButton className="detail__back" icon={chevronLeft} size={72} label="Volver" onClick={goBack} />
          <h1 className="detail__title text-h2">{post.name}</h1>
        </header>

        <div className="detail__section">
          <PostContent
            post={post}
            heading={post.author.username}
            onComments={() => setParams({ comentarios: '1' })}
            onEdit={isMine(post) ? () => navigate(`/app/publicacion/${post.id}/editar`) : undefined}
            onDelete={isMine(post) ? onDelete : undefined}
            managing={busy}
          >
            {error && <p role="alert">{error}</p>}
            {youtube && <section className="detail__youtube">
              <p className="detail__label text-boton">Vídeo de YouTube</p>
              <iframe title={`Tutorial de ${post.name}`} src={`https://www.youtube-nocookie.com/embed/${youtube}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              <a href={`https://www.youtube.com/watch?v=${youtube}`} target="_blank" rel="noopener noreferrer">Ver en YouTube ↗</a>
            </section>}
            {!!post.attachments?.length && <section className="detail__files">
              <p className="detail__files-title text-boton">Patrones para descargar</p>
              <ul className="detail__files-list">
                {post.attachments.map(file => <li key={file.id}>
                  <a href={`/api/posts/${post.id}/attachments/${file.id}`} download={file.name}>{file.name}</a>
                  <span className="text-caption"> ({Math.max(1, Math.round(file.size / 1024))} KB)</span>
                </li>)}
              </ul>
            </section>}
            {post.video && (
              <>
                <p className="detail__label text-boton">Vídeo relacionado</p>
                {playing && post.video.url ? (
                  <video className="detail__video" src={post.video.url} controls autoPlay />
                ) : (
                  <button className="detail__video" onClick={onPlay} aria-label="Reproducir vídeo">
                    <img className="detail__video-thumb" src={post.video.thumbnail} alt="" />
                    <span className="detail__play">
                      <span className="detail__play-icon">
                        <img src={play} alt="" width={19.9186} height={17.25} />
                      </span>
                    </span>
                  </button>
                )}
              </>
            )}

            {post.files.length > 0 && (
              <div className="detail__files text-boton">
                <p className="detail__files-title">Archivos relacionados</p>
                <ul className="detail__files-list">
                  {post.files.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="detail__spacer" />
          </PostContent>
        </div>
      </div>

      {notice && <div className="detail__toast text-caption">El vídeo no está disponible en la demo</div>}
      {params.get('comentarios') && <CommentsSheet postId={post.id} onClose={() => setParams({})} />}
    </div>
  )
}
