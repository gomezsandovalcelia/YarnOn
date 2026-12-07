import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { useResults } from '../../data/results'
import type { Post } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { ResultViewer } from './ResultViewer'
import './ResultsGallery.css'

/** «Así les ha quedado»: fotos de quienes han hecho el proyecto, dentro de su publicación. */
export function ResultsGallery({ post }: { post: Post }) {
  const navigate = useNavigate()
  const { isMine } = usePosts()
  const gallery = useResults(`/posts/${post.id}/results`)
  // Desde una notificación se abre directamente su foto
  const location = useLocation()
  const linked = (location.state as { result?: string } | null)?.result ?? null
  const [openId, setOpenId] = useState<string | null>(linked)
  const section = useRef<HTMLElement>(null)
  const own = isMine(post)
  const { results, total, mine, more, loading, error } = gallery
  const open = results.find(r => r.id === openId)
  const loaded = results.length > 0 || (!loading && !error)
  useEffect(() => { if (linked && loaded) section.current?.scrollIntoView() }, [loaded, location.key])
  // Desde el panel de notificaciones se puede llegar con la galería ya cargada, sin la foto nueva
  useEffect(() => {
    if (!linked) return
    setOpenId(linked)
    if (!loading && !results.some(r => r.id === linked)) void gallery.reload()
  }, [location.key])

  const close = () => {
    setOpenId(null)
    // Al volver a esta entrada del historial no debe abrirse otra vez
    if (linked) navigate({ search: location.search }, { replace: true, state: null })
  }

  return (
    <section className="results" ref={section} aria-label="Así les ha quedado">
      <h2 className="results__title text-title">Así les ha quedado{total > 0 && ` (${total})`}</h2>

      {loaded && results.length === 0 && !mine && (
        <p className="results__empty text-body">
          {own ? 'Cuando alguien haga tu proyecto y comparta su foto, aparecerá aquí.' : '¿Has hecho este proyecto? Comparte la primera foto.'}
        </p>
      )}

      {results.length > 0 && (
        <ul className="results__list">
          {results.map(r => (
            <li key={r.id}>
              <button className={`results__item${r.hidden ? ' is-hidden' : ''}`} aria-label={`Ver la foto de ${r.author.username}${r.hidden ? ' (oculta)' : ''}`} onClick={() => setOpenId(r.id)}>
                <img className="results__img" src={r.image} alt="" loading="lazy" />
                <span className="results__name text-caption">{r.hidden ? 'Oculta' : r.author.username}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p role="alert">{error}</p>}
      {(more || error) && <button className="results__link text-body" disabled={loading} onClick={() => void gallery.loadMore()}>{loading ? 'Cargando…' : error ? 'Reintentar' : 'Ver más fotos'}</button>}

      {mine?.hidden && <p className="results__empty text-body">Quien publicó el proyecto ha quitado tu foto de esta galería. Sigue en tu perfil.</p>}
      {loaded && !own && (
        <Button
          size="block"
          variant="secondary"
          onClick={() => navigate(mine ? `/app/resultado/${mine.id}` : `/app/publicacion/${post.id}/resultado`)}
        >
          {mine ? 'Editar mi foto' : 'Yo también lo he hecho'}
        </Button>
      )}

      {open && (
        <ResultViewer
          result={open}
          onClose={close}
          onToggleHidden={own ? () => gallery.setHidden(open.id, !open.hidden) : undefined}
        />
      )}
    </section>
  )
}
