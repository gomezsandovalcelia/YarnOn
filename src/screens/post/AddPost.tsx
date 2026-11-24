import { useNavigate } from 'react-router-dom'
import { usePosts } from '../../data/PostsContext'
import { ProjectForm } from '../../features/posts/ProjectForm'

const empty = { name: '', description: '', image: '', files: [], youtubeUrl: '', attachments: [], level: '', material: '', thickness: '', needle: '' }

export function AddPost() {
  const navigate = useNavigate()
  const { createPost } = usePosts()

  return (
    <ProjectForm
      title="Añade un proyecto"
      initial={empty}
      onBack={() => navigate(-1)}
      onSubmit={async (v, _imageChanged, markSaved) => {
        const id = await createPost({ ...v, name: v.name.trim(), description: v.description.trim() })
        markSaved()
        // Al publicar se abre la publicación nueva
        navigate(`/app/publicacion/${id}`, { replace: true })
      }}
    />
  )
}
