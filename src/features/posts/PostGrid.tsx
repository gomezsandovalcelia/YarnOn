import { useNavigate } from 'react-router-dom'
import type { Post } from '../../data/demo'
import { WALL, useMediaQuery } from '../../hooks/useMediaQuery'
import { ProjectGrid } from './ProjectGrid'
import { VideoMark } from './VideoMark'
import './PostGrid.css'

function PostCard({ post }: { post: Post }) {
  const navigate = useNavigate()
  return (
    <button className="post-grid__card" data-reveal onClick={() => navigate(`/app/publicacion/${post.id}`)}>
      <img
        className="post-grid__img project-photo"
        src={post.image}
        alt=""
        loading="lazy"
        style={post.cardPosition ? { objectPosition: post.cardPosition } : undefined}
      />
      {post.video && <VideoMark />}
      <span className="post-grid__title text-title">{post.name}</span>
    </button>
  )
}

/** Proyectos guardados: cuadrícula sencilla en móvil, con autoría y guardar en pantallas anchas. */
export function PostGrid({ posts }: { posts: Post[] }) {
  const wall = useMediaQuery(WALL)

  if (wall) return <div className="post-grid__wall"><ProjectGrid posts={posts} /></div>

  return <div className="post-grid">{posts.map(post => <PostCard key={post.id} post={post} />)}</div>
}
