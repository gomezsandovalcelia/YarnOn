import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { SearchBox } from '../../components/SearchBox'
import { usePosts } from '../../data/PostsContext'
import { ActiveTags } from '../../features/posts/ActiveTags'
import { FilterBlock, emptyTags, type Tags } from '../../features/posts/FilterBlock'
import { ProjectGrid } from '../../features/posts/ProjectGrid'
import { paramsWithTags, tagKeys } from '../../features/posts/tagParams'
import { useUrlTags } from '../../features/posts/useUrlTags'
import { useDragScroll } from '../../hooks/useDragScroll'
import { DESKTOP, WALL, useMediaQuery } from '../../hooks/useMediaQuery'
import { searchPosts } from '../../utils/search'
import { useReveal } from '../../hooks/useReveal'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import './Search.css'

// Espera antes de llevar a la URL lo que se escribe
const URL_DELAY = 200

export function Search() {
  const navigate = useNavigate()
  const { communityPosts, recentPosts, addRecent } = usePosts()
  const [params, setParams] = useSearchParams()
  // Escritorio: los filtros están siempre a la vista y se aplican al momento
  const wall = useMediaQuery(WALL)
  const desktop = useMediaQuery(DESKTOP)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const showFilters = filtersOpen && !desktop
  const [draft, setDraft] = useState<Tags>(emptyTags)
  const bodyRef = useRef<HTMLDivElement>(null)
  useDragScroll(bodyRef)
  const { key } = useLocation()
  const restored = useScrollMemory(bodyRef, key)
  useReveal(bodyRef, { skipInitial: restored })

  // Lo escrito va en el estado: la URL se actualiza después y, si mandara ella, movería el cursor y perdería letras
  const urlQuery = params.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  const timer = useRef(0)
  const navigationType = useNavigationType()
  useEffect(() => {
    if (navigationType === 'POP') setQuery(urlQuery)
  }, [key])
  useEffect(() => () => clearTimeout(timer.current), [])

  // Al pasar a escritorio el panel se sustituye por la barra de filtros: su borrador dejaría de valer
  useEffect(() => {
    if (desktop) setFiltersOpen(false)
  }, [desktop])

  const [tags, setLocalTags] = useUrlTags()
  const activeTags = tagKeys.filter((k) => tags[k])
  const searching = query.trim() !== '' || activeTags.length > 0
  const results = searching ? searchPosts(communityPosts, query, tags) : recentPosts

  const update = (q: string, t: Tags) => {
    setLocalTags(t)
    clearTimeout(timer.current)
    setParams(paramsWithTags(new URLSearchParams(q ? { q } : {}), t), { replace: true })
  }

  const type = (q: string) => {
    setQuery(q)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => update(q, tags), URL_DELAY)
  }

  // Al salir del campo (p. ej. para abrir un proyecto), para que Atrás recupere la búsqueda
  const flush = () => {
    if (query !== urlQuery) update(query, tags)
  }

  const toggleFilters = () => {
    if (!showFilters) setDraft(tags)
    setFiltersOpen(!showFilters)
  }

  const open = (id: string) => {
    addRecent(id)
    navigate(`/app/publicacion/${id}`)
  }

  return (
    <div className="search" onBlur={flush}>
      <h1 className="visually-hidden">Buscar</h1>
      <p className="visually-hidden" role="status">{searching ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}` : ''}</p>
      <SearchBox className="search__box" value={query} onChange={type} />

      <div className="search__bar">
        <h2 className="search__label text-title">{searching ? 'Resultados' : 'Recientes'}</h2>
        {!desktop && <button
          className={`search__filters-btn text-boton${showFilters ? ' is-open' : ''}`}
          aria-expanded={showFilters}
          onClick={toggleFilters}
        >
          Filtros{activeTags.length > 0 && !showFilters ? ` (${activeTags.length})` : ''}
        </button>}
      </div>

      <div className="search__body" data-tab-scroll ref={bodyRef}>
        {showFilters ? (
          <div className="search__filters">
            <FilterBlock value={draft} onChange={setDraft} />
            <Button
              size="block"
              onClick={() => {
                update(query, draft)
                setFiltersOpen(false)
              }}
            >
              Aceptar
            </Button>
          </div>
        ) : (
          <>
            <ActiveTags tags={tags} onChange={(t) => update(query, t)} />

            {results.length > 0 && wall && <div className="search__wall"><ProjectGrid posts={results} onOpen={addRecent} /></div>}
            {results.length > 0 && !wall && (
              <ul className="search__list">
                {results.map((post) => (
                  <li key={post.id} className="search__item" data-reveal>
                    <button className="search__result" onClick={() => open(post.id)}>
                      <img
                        className="search__thumb project-photo"
                        src={post.image}
                        alt=""
                        style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
                      />
                      <span className="search__name text-title">{post.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {results.length === 0 && (
              <p className="search__empty text-body">
                {searching ? 'No hemos encontrado proyectos. Prueba con otras palabras o quita algún filtro.' : 'Aquí verás lo último que hayas consultado.'}
              </p>
            )}
          </>
        )}
      </div>

      {desktop && (
        <aside className="search__aside" aria-label="Filtros">
          <div className="search__aside-head">
            <h2 className="search__label text-title">Filtros</h2>
            {activeTags.length > 0 && <button className="search__reset text-boton" onClick={() => update(query, emptyTags)}>Quitar todos</button>}
          </div>
          <FilterBlock value={tags} onChange={(t) => update(query, t)} />
        </aside>
      )}
    </div>
  )
}
