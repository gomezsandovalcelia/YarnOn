import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import type { Post } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { useQuestions } from '../../data/questions'
import { QuestionCard } from './QuestionCard'
import './QuestionsSection.css'

// Las que se ven sin pedir más: el proyecto no debe quedar enterrado
const FIRST = 3

/** «Dudas» de un proyecto, dentro de su publicación. */
export function QuestionsSection({ post }: { post: Post }) {
  const navigate = useNavigate()
  const { isMine } = usePosts()
  const { questions, next, total = 0, accepts = true, loading, error, loadMore } = useQuestions(`/posts/${post.id}/questions`)
  const [expanded, setExpanded] = useState(false)
  const own = isMine(post)
  const loaded = questions.length > 0 || (!loading && !error)
  const shown = expanded ? questions : questions.slice(0, FIRST)
  const more = next !== null || shown.length < questions.length
  const empty = !accepts
    ? null
    : own ? 'Cuando alguien tenga una duda sobre tu proyecto, aparecerá aquí.' : '¿Hay algo que no te sale? Pregunta y te responderá quien lo sepa.'

  return (
    <section className="questions" aria-label="Dudas">
      <h2 className="questions__title text-title">Dudas{total > 0 && ` (${total})`}</h2>

      {loading && questions.length === 0 && <p className="questions__note text-body" role="status">Cargando dudas…</p>}
      {loaded && questions.length === 0 && empty && <p className="questions__note text-body">{empty}</p>}

      {shown.length > 0 && (
        <ul className="question-list">
          {shown.map(q => <li key={q.id}><QuestionCard question={q} /></li>)}
        </ul>
      )}

      {error && <p className="form-error text-body" role="alert">{error}</p>}
      {(more || error) && (
        <button className="questions__more text-body" disabled={loading} onClick={() => {
          const hidden = shown.length < questions.length
          setExpanded(true)
          if (error || !hidden) void loadMore()
        }}>
          {loading ? 'Cargando…' : error ? 'Reintentar' : 'Ver más dudas'}
        </button>
      )}

      {loaded && !accepts && (
        <p className="questions__note text-body">
          {own ? 'Ahora no aceptas dudas. Puedes cambiarlo en los ajustes de tu perfil.' : 'Quien publicó este proyecto no acepta dudas ahora.'}
        </p>
      )}
      {loaded && !own && accepts && (
        <Button size="block" variant="secondary" onClick={() => navigate(`/app/publicacion/${post.id}/preguntar`)}>Preguntar una duda</Button>
      )}
    </section>
  )
}
