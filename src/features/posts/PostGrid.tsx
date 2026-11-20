import { useNavigate } from 'react-router-dom'
import type { Post } from '../../data/demo'
import divider from '../../assets/icons/profile-divider.svg'
import './PostGrid.css'

/** Cuadrícula de publicaciones en filas de dos, con una línea debajo de cada fila (perfil y guardados). */
export function PostGrid({ posts }: { posts: Post[] }) {
  const navigate = useNavigate()
  const rows = Array.from({ length: Math.ceil(posts.length / 2) }, (_, i) => posts.slice(i * 2, i * 2 + 2))

  return (
    <div className="post-grid">
      {rows.map((row, i) => (
        <div key={i} className="post-grid__group">
          <div className="post-grid__row">
            {row.map((post) => (
              <button key={post.id} className="post-grid__card" onClick={() => navigate(`/app/publicacion/${post.id}`)}>
                <span className="post-grid__title text-title">{post.name}</span>
                <img
                  className="post-grid__img"
                  src={post.image}
                  alt=""
                  style={post.cardPosition ? { objectPosition: post.cardPosition } : undefined}
                />
              </button>
            ))}
          </div>
          <img className="post-grid__divider" src={divider} alt="" width={359.001} height={1} />
        </div>
      ))}
    </div>
  )
}
