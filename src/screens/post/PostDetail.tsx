import { useEffect, useRef, useState } from 'react'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import { DESKTOP, useMediaQuery } from '../../hooks/useMediaQuery'
import { useReveal } from '../../hooks/useReveal'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ScreenHeader } from '../../components/ScreenHeader'
import { usePosts } from '../../data/PostsContext'
import { PostContent } from '../../features/posts/PostContent'
import { Comments, CommentsSheet } from '../../features/posts/CommentsSheet'
import { PatternSteps } from '../../features/patterns/PatternSteps'
import { ProjectGrid } from '../../features/posts/ProjectGrid'
import { ResultsGallery } from '../../features/results/ResultsGallery'
import { relatedPosts } from '../../utils/search'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import play from '../../assets/icons/play.svg'
import './PostDetail.css'
import { youtubeId } from '../../../shared/youtube.mjs'

export function PostDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getPost, isMine, deletePost, communityPosts } = usePosts()
  const [params, setParams] = useSearchParams()
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const deleting = useRef(false)
  const goBack = useGoBack()
  const location = useLocation()
  useDragScroll(scrollRef)
  useScrollMemory(scrollRef, location.key)
  useReveal(scrollRef)
  // Escritorio: foto a la izquierda, datos y comentarios a la derecha y más proyectos debajo
  const desktop = useMediaQuery(DESKTOP)
  const commentInput = useRef<HTMLInputElement>(null)
  const post = getPost(id)
  const showComments = !!params.get('comentarios')

  // Si el panel se abrió desde aquí, cerrarlo deshace ese paso: así Atrás no lo vuelve a abrir
  const closing = useRef(false)
  const closeComments = () => {
    if (closing.current) return
    closing.current = true
    if ((location.state as { sheet?: boolean } | null)?.sheet) navigate(-1)
    else setParams({}, { replace: true })
  }

  // En escritorio los comentarios ya están a la vista
  useEffect(() => {
    closing.current = false
    if (desktop && showComments) closeComments()
  }, [desktop, showComments])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(false), 2200)
    return () => clearTimeout(t)
  }, [notice])

  if (!post) return <Navigate to={deleting.current ? '/app/perfil' : '/app/inicio'} replace />


  const onPlay = () => (post.video?.url ? setPlaying(true) : setNotice(true))
  const related = desktop ? relatedPosts(communityPosts, post) : []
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
        {desktop ? (
          <button className="detail__back text-boton" onClick={goBack}>
            <img src={chevronLeft} alt="" width={28} height={28} />
            Volver
          </button>
        ) : (
          <ScreenHeader title={post.name} onBack={goBack} />
        )}

        <div className="detail__section">
          <PostContent
            post={post}
            heading={desktop ? post.name : undefined}
            headingLevel="h1"
            onComments={() => (desktop ? commentInput.current?.focus() : setParams({ comentarios: '1' }, { state: { sheet: true } }))}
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
            {post.pattern && <PatternSteps pattern={post.pattern} />}
            {!!post.attachments?.length && <section className="detail__files">
              <p className="detail__files-title text-boton">Patrones para descargar</p>
              <ul className="detail__files-list">
                {post.attachments.map(file => <li key={file.id}>
                  <a href={`/api/posts/${post.id}/attachments/${file.id}`} download={file.name}>{file.name}</a>
                  <span className="text-caption">{Math.max(1, Math.round(file.size / 1024))} KB</span>
                </li>)}
              </ul>
              <Link className="detail__files-help text-body" to="/app/patrones">¿Cómo se lee un patrón?</Link>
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
            <ResultsGallery key={post.id} post={post} />
            {desktop && (
              <section className="detail__comments" aria-label="Comentarios">
                <h2 className="detail__subtitle text-title">Comentarios{post.comments.length > 0 && ` (${post.comments.length})`}</h2>
                <Comments postId={post.id} inputRef={commentInput} />
              </section>
            )}
            <div className="detail__spacer" />
          </PostContent>
        </div>

        {desktop && related.length > 0 && (
          <section className="detail__more">
            <h2 className="detail__subtitle text-title">Más proyectos</h2>
            <ProjectGrid posts={related} />
          </section>
        )}
      </div>

      {notice && <div className="detail__toast text-caption">El vídeo no está disponible en la demo</div>}
      {showComments && !desktop && <CommentsSheet postId={post.id} onClose={closeComments} />}
    </div>
  )
}
