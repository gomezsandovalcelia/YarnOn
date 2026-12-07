import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppHeader } from '../../components/AppHeader'
import { NotificationsBell } from '../../components/NotificationsBell'
import { Button } from '../../components/Button'
import { usePosts } from '../../data/PostsContext'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useReveal } from '../../hooks/useReveal'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import { smoothBehavior } from '../../utils/motion'
import { PostContent } from '../../features/posts/PostContent'
import { ActiveTags } from '../../features/posts/ActiveTags'
import { emptyTags, type Tags } from '../../features/posts/FilterBlock'
import { paramsWithTags, tagKeys } from '../../features/posts/tagParams'
import { useUrlTags } from '../../features/posts/useUrlTags'
import { searchPosts } from '../../utils/search'
import { FeedCard } from './FeedCard'
import { FeedFilters } from './FeedFilters'
import './Home.css'

export function Home() {
  const navigate = useNavigate()
  const { feedPosts, profile } = usePosts()
  const [, setParams] = useSearchParams()
  const feedRef = useRef<HTMLDivElement>(null)
  useDragScroll(feedRef)
  // Inicio siempre vuelve a donde estaba, pero cada cuenta al suyo
  const restored = useScrollMemory(feedRef, `inicio:${profile.id}`)
  useReveal(feedRef, { skipInitial: restored })

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [tags, setLocalTags] = useUrlTags()
  const activeCount = tagKeys.filter((k) => tags[k]).length
  const posts = activeCount > 0 ? searchPosts(feedPosts, '', tags) : feedPosts

  const setTags = (next: Tags) => {
    setLocalTags(next)
    setParams((prev) => paramsWithTags(prev, next), { replace: true })
    feedRef.current?.scrollTo({ top: 0 })
  }

  return (
    <div className="home">
      <h1 className="visually-hidden">Inicio</h1>
      <AppHeader onLogoClick={() => feedRef.current?.scrollTo({ top: 0, behavior: smoothBehavior() })}>
        <button
          type="button"
          className={`feed-filters-btn text-boton${activeCount > 0 ? ' is-active' : ''}`}
          aria-haspopup="dialog"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(true)}
        >
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            <path d="M4 8H11M17 8H20M4 16H7M13 16H20" />
            <circle cx={14} cy={8} r={3} />
            <circle cx={10} cy={16} r={3} />
          </svg>
          Filtros{activeCount > 0 && ` (${activeCount})`}
        </button>
        <NotificationsBell />
      </AppHeader>

      <div className="home__feed" data-tab-scroll ref={feedRef}>
        <ActiveTags tags={tags} onChange={setTags} />
        <div className="home__feed-inner">
          {feedPosts.length === 0 && <p className="profile__notice">Todavía no hay publicaciones. ¡Comparte tu primer proyecto!</p>}
          {feedPosts.length > 0 && posts.length === 0 && (
            <div className="home__empty text-body" role="status">
              <p>Ningún proyecto cumple todos estos filtros.</p>
              <Button variant="secondary" onClick={() => setTags(emptyTags)}>Quitar filtros</Button>
            </div>
          )}
          {posts.map((post) => (
            <FeedCard key={post.id}>
              <PostContent
                post={post}
                summary
                heading={post.title}
                onOpen={() => navigate(`/app/publicacion/${post.id}`)}
              />
            </FeedCard>
          ))}
        </div>
      </div>

      {filtersOpen && <FeedFilters value={tags} count={posts.length} onChange={setTags} onClose={() => setFiltersOpen(false)} />}
    </div>
  )
}
