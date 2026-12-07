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
import { DeletePostDialog } from '../../features/posts/DeletePostDialog'
import { Comments, CommentsSheet } from '../../features/posts/CommentsSheet'
import { PatternSteps } from '../../features/patterns/PatternSteps'
import { ProjectGrid } from '../../features/posts/ProjectGrid'
import { QuestionsSection } from '../../features/questions/QuestionsSection'
import { ResultsGallery } from '../../features/results/ResultsGallery'
import { relatedPosts } from '../../utils/search'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import { YouTubeVideo } from '../../components/YouTubeVideo'
import './PostDetail.css'
import { youtubeId } from '../../../shared/youtube.mjs'

export function PostDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getPost, isMine, deletePost, communityPosts } = usePosts()
  const [params, setParams] = useSearchParams()
  const [confirming, setConfirming] = useState(false)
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
  const commentsSection = useRef<HTMLElement>(null)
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
    if (!showComments) closing.current = false
    if (desktop && showComments) {
      commentsSection.current?.scrollIntoView()
      closeComments()
    }
  }, [desktop, showComments])

  if (!post) return <Navigate to={deleting.current ? '/app/perfil' : '/app/inicio'} replace />


  const related = desktop ? relatedPosts(communityPosts, post) : []
  const youtube = youtubeId(post.youtubeUrl ?? '')
  const onDelete = async () => {
    deleting.current = true
    try { await deletePost(post.id) }
    catch (e) { deleting.current = false; throw e }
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
            onComments={desktop ? undefined : () => setParams({ comentarios: '1' }, { state: { sheet: true } })}
            onEdit={isMine(post) ? () => navigate(`/app/publicacion/${post.id}/editar`) : undefined}
            onDelete={isMine(post) ? () => setConfirming(true) : undefined}
          >
            {youtube && <section className="detail__youtube">
              <p className="detail__label text-boton">Vídeo de YouTube</p>
              <YouTubeVideo url={post.youtubeUrl} title={`Tutorial de ${post.name}`} />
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
            <QuestionsSection key={`dudas-${post.id}`} post={post} />
            {desktop && (
              <section className="detail__comments" ref={commentsSection} aria-label="Comentarios">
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

      {confirming && <DeletePostDialog name={post.name} onConfirm={onDelete} onClose={() => setConfirming(false)} />}
      {showComments && !desktop && <CommentsSheet postId={post.id} onClose={closeComments} />}
    </div>
  )
}
