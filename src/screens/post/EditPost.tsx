import { useRef } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { usePosts } from '../../data/PostsContext'
import { useGoBack } from '../../hooks/useGoBack'
import { ProjectForm } from '../../features/posts/ProjectForm'

export function EditPost() {
  const { id = '' } = useParams()
  const goBack = useGoBack(`/app/publicacion/${id}`)
  const { getPost, isMine, updatePost, deletePost } = usePosts()
  const deleting = useRef(false)
  const post = getPost(id)

  if (!post || !isMine(post)) return <Navigate to={deleting.current ? '/app/perfil' : '/app/inicio'} replace />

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
        pattern: post.pattern ?? null,
        video: post.video ? { url: post.video.url } : null,
        level: post.level,
        material: post.material,
        thickness: post.thickness ?? '',
        needle: post.needle,
      }}
      onBack={goBack}
      onDelete={async () => {
        deleting.current = true
        try { await deletePost(post.id) }
        catch (e) { deleting.current = false; throw e }
      }}
      onSubmit={async (v, imageChanged, markSaved, videoId) => {
        await updatePost(post.id, {
          title: v.name.trim(),
          name: v.name.trim(),
          description: v.description.trim(),
          files: v.files,
          youtubeUrl: v.youtubeUrl,
          attachments: v.attachments,
          pattern: v.pattern,
          level: v.level,
          material: v.material,
          thickness: v.thickness,
          needle: v.needle,
          ...(videoId !== undefined ? { videoId } : {}),
          ...(imageChanged ? { image: v.image, imagePosition: '', cardPosition: '' } : {}),
        })
        markSaved()
        goBack()
      }}
    />
  )
}
