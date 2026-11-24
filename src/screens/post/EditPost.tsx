import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { usePosts } from '../../data/PostsContext'
import { ProjectForm } from '../../features/posts/ProjectForm'

export function EditPost() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getPost, isMine, updatePost } = usePosts()
  const post = getPost(id)

  if (!post || !isMine(post)) return <Navigate to="/app/inicio" replace />

  return (
    <ProjectForm
      title="Edita un proyecto"
      imagePosition={post.imagePosition}
      initial={{
        name: post.title,
        description: post.description,
        image: post.image,
        files: post.files,
        youtubeUrl: post.youtubeUrl ?? '',
        attachments: post.attachments ?? [],
        level: post.level,
        material: post.material,
        thickness: post.thickness ?? '',
        needle: post.needle,
      }}
      onBack={() => navigate(-1)}
      onSubmit={async (v, imageChanged, markSaved) => {
        await updatePost(post.id, {
          title: v.name.trim(),
          name: v.name.trim(),
          description: v.description.trim(),
          files: v.files,
          youtubeUrl: v.youtubeUrl,
          attachments: v.attachments,
          level: v.level,
          material: v.material,
          thickness: v.thickness,
          needle: v.needle,
          ...(imageChanged ? { image: v.image, imagePosition: '', cardPosition: '' } : {}),
        })
        markSaved()
        navigate(`/app/publicacion/${post.id}`, { replace: true })
      }}
    />
  )
}
