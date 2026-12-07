import { useNavigate } from 'react-router-dom'
import { usePosts } from '../../data/PostsContext'
import { useGoBack } from '../../hooks/useGoBack'
import { ProjectForm } from '../../features/posts/ProjectForm'

const empty = { name: '', description: '', image: '', files: [], youtubeUrl: '', attachments: [], pattern: null, video: null, level: '', material: '', thickness: '', needle: '' }

export function AddPost() {
  const navigate = useNavigate()
  const { createPost } = usePosts()
  const goBack = useGoBack()

  return (
    <ProjectForm
      title="Añade un proyecto"
      initial={empty}
      onBack={goBack}
      onSubmit={async ({ video: _video, ...v }, _imageChanged, markSaved, videoId) => {
        const id = await createPost({ ...v, name: v.name.trim(), description: v.description.trim(), ...(videoId ? { videoId } : {}) })
        markSaved()
        // Al publicar se abre la publicación nueva
        navigate(`/app/publicacion/${id}`, { replace: true })
      }}
    />
  )
}
