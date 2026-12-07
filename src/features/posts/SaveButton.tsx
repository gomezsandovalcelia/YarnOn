import { useState } from 'react'
import { IconButton } from '../../components/IconButton'
import { usePosts } from '../../data/PostsContext'
import bookmark from '../../assets/icons/bookmark.svg'
import bookmarkFilled from '../../assets/icons/bookmark-filled.svg'

type SaveButtonProps = {
  postId: string
  size: number
  className?: string
}

/** Marcador para guardar un proyecto de otra persona; en los propios no aparece. La animación está en PostContent.css. */
export function SaveButton({ postId, size, className = '' }: SaveButtonProps) {
  const { getPost, isMine, isSaved, toggleSave } = usePosts()
  const saved = isSaved(postId)
  // Solo se anima al pulsarlo, no al cargar proyectos ya guardados
  const [pressed, setPressed] = useState(false)

  const post = getPost(postId)
  if (post && isMine(post)) return null

  return (
    <IconButton
      icon={saved ? bookmarkFilled : bookmark}
      size={size}
      label={saved ? 'Quitar de guardados' : 'Guardar'}
      aria-pressed={saved}
      className={`${className}${saved && pressed ? ' post__pop' : ''}`}
      onClick={() => { setPressed(true); toggleSave(postId) }}
      // Al terminar se quita: si no, se repetiría cada vez que se despliega la tarjeta
      onAnimationEnd={(e) => { if (e.animationName === 'save-burst') setPressed(false) }}
    />
  )
}
