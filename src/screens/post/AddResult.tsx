import { Navigate, useParams } from 'react-router-dom'
import { createResult } from '../../data/results'
import { usePosts } from '../../data/PostsContext'
import { ResultForm } from '../../features/results/ResultForm'

const empty = { image: '', note: '' }

export function AddResult() {
  const { id = '' } = useParams()
  const { getPost, isMine } = usePosts()
  const post = getPost(id)

  if (!post) return <Navigate to="/app/inicio" replace />
  if (isMine(post)) return <Navigate to={`/app/publicacion/${id}`} replace />

  return (
    <ResultForm
      title="¿Cómo te ha quedado?"
      projectName={post.name}
      projectAuthor={post.author.username}
      initial={empty}
      fallback={`/app/publicacion/${id}`}
      onSubmit={({ image = '', note }) => createResult(id, { image, note })}
    />
  )
}
