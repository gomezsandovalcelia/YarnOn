import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppHeader } from '../../components/AppHeader'
import { BadgeButton } from '../../components/Badge'
import { Button } from '../../components/Button'
import { usePosts } from '../../data/PostsContext'
import { FilterBlock, emptyTags, tagKinds, type Tags } from '../../features/posts/FilterBlock'
import { useDragScroll } from '../../hooks/useDragScroll'
import { searchPosts } from '../../utils/search'
import searchIcon from '../../assets/icons/search.svg'
import closeCircle from '../../assets/icons/close-circle.svg'
import './Search.css'

// Los filtros viajan en la URL para que al volver de una publicación sigan puestos
const paramNames: Record<keyof Tags, string> = { level: 'nivel', material: 'material', thickness: 'grosor', needle: 'aguja' }

export function Search() {
  const navigate = useNavigate()
  const { communityPosts, recentPosts, addRecent } = usePosts()
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [draft, setDraft] = useState<Tags>(emptyTags)
  const bodyRef = useRef<HTMLDivElement>(null)
  useDragScroll(bodyRef)

  const query = params.get('q') ?? ''
  const tags: Tags = {
    level: params.get(paramNames.level) ?? '',
    material: params.get(paramNames.material) ?? '',
    thickness: params.get(paramNames.thickness) ?? '',
    needle: params.get(paramNames.needle) ?? '',
  }
  const activeTags = (Object.keys(tags) as (keyof Tags)[]).filter((k) => tags[k])
  const searching = query.trim() !== '' || activeTags.length > 0
  const results = searching ? searchPosts(communityPosts, query, tags) : recentPosts

  const update = (q: string, t: Tags) => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    for (const k of Object.keys(t) as (keyof Tags)[]) if (t[k]) next.set(paramNames[k], t[k])
    setParams(next, { replace: true })
  }

  const toggleFilters = () => {
    if (!showFilters) setDraft(tags)
    setShowFilters(!showFilters)
  }

  const open = (id: string) => {
    addRecent(id)
    navigate(`/app/publicacion/${id}`)
  }

  return (
    <div className="search">
      <AppHeader />

      <label className="search__box">
        <input
          className="search__input text-body"
          type="search"
          placeholder="Buscar..."
          autoFocus
          value={query}
          onChange={(e) => update(e.target.value, tags)}
        />
        {query ? (
          <button className="search__clear" aria-label="Borrar búsqueda" onClick={() => update('', tags)}>
            <img src={closeCircle} alt="" width={24} height={24} />
          </button>
        ) : (
          <img src={searchIcon} alt="" width={24} height={24} />
        )}
      </label>

      <div className="search__bar">
        <h2 className="search__label text-title">{searching ? 'Resultados' : 'Recientes'}</h2>
        <button
          className={`search__filters-btn text-boton${showFilters ? ' is-open' : ''}`}
          aria-expanded={showFilters}
          onClick={toggleFilters}
        >
          Filtros{activeTags.length > 0 && !showFilters ? ` (${activeTags.length})` : ''}
        </button>
      </div>

      <div className="search__body" ref={bodyRef}>
        {showFilters ? (
          <div className="search__filters">
            <FilterBlock value={draft} onChange={setDraft} />
            <Button
              size="block"
              onClick={() => {
                update(query, draft)
                setShowFilters(false)
              }}
            >
              Aceptar
            </Button>
          </div>
        ) : (
          <>
            {activeTags.length > 0 && (
              <div className="search__active-tags">
                {activeTags.map((k) => (
                  <BadgeButton key={k} kind={tagKinds[k]} selected title="Quitar filtro" onClick={() => update(query, { ...tags, [k]: '' })}>
                    {`${tags[k]}  ×`}
                  </BadgeButton>
                ))}
              </div>
            )}

            {results.length > 0 ? (
              <ul className="search__list">
                {results.map((post) => (
                  <li key={post.id} className="search__item">
                    <button className="search__result" onClick={() => open(post.id)}>
                      <img
                        className="search__thumb"
                        src={post.image}
                        alt=""
                        style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
                      />
                      <span className="search__name text-title">{post.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="search__empty text-body">
                {searching ? 'No hemos encontrado proyectos. Prueba con otras palabras o quita algún filtro.' : 'Aquí verás lo último que hayas consultado.'}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
