import { useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ScreenHeader } from '../../components/ScreenHeader'
import { usePosts } from '../../data/PostsContext'
import { useQuestionNews, useQuestions } from '../../data/questions'
import { QuestionCard } from '../../features/questions/QuestionCard'
import '../../features/questions/QuestionsSection.css'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import './Questions.css'

const label = (name: string, count: number) => (count === 0 ? name : `${name} (${count === 1 ? '1 nueva' : `${count} nuevas`})`)

/** Las dudas de la cuenta: las de sus proyectos y las que ha hecho. */
export function MyQuestions() {
  const { profile } = usePosts()
  const [params] = useSearchParams()
  const asked = params.get('ver') === 'hechas'
  const { questions, next, loading, error, loadMore } = useQuestions(`/account/questions?box=${asked ? 'asked' : 'received'}`)
  const news = useQuestionNews()
  const scrollRef = useRef<HTMLDivElement>(null)
  const goBack = useGoBack('/app/perfil')
  useDragScroll(scrollRef)
  useScrollMemory(scrollRef, useLocation().key)

  return (
    <div className="question-screen" ref={scrollRef}>
      <ScreenHeader title="Mis dudas" backLabel="Volver al perfil" onBack={goBack} />
      <div className="question-screen__body">
        <nav className="question-tabs" aria-label="Qué dudas ver">
          {/* replace: Atrás vuelve al perfil, no a la otra lista */}
          <Link className="question-tabs__item text-boton" to="/app/perfil/dudas" replace aria-current={asked ? undefined : 'page'}>{label('Recibidas', news.received)}</Link>
          <Link className="question-tabs__item text-boton" to="/app/perfil/dudas?ver=hechas" replace aria-current={asked ? 'page' : undefined}>{label('Hechas', news.asked)}</Link>
        </nav>

        {!asked && profile.acceptsQuestions === false && (
          <p className="question__note text-body">Ahora no aceptas dudas. <Link to="/app/perfil/ajustes">Cambiar en ajustes</Link></p>
        )}
        {loading && questions.length === 0 && <p className="question__note text-body" role="status">Cargando dudas…</p>}
        {!loading && !error && questions.length === 0 && (
          <p className="question__note question__note--empty text-body">
            {asked ? 'Todavía no has preguntado nada. Entra en un proyecto y pulsa «Preguntar una duda».' : 'Todavía no has recibido dudas. Las que te hagan en tus proyectos aparecerán aquí.'}
          </p>
        )}
        {questions.length > 0 && (
          <ul className="question-list">
            {questions.map(q => <li key={q.id}><QuestionCard question={q} showProject /></li>)}
          </ul>
        )}
        {error && <p className="form-error text-body" role="alert">{error}</p>}
        {(next || error) && <button className="questions__more text-body" disabled={loading} onClick={() => void loadMore()}>{loading ? 'Cargando…' : error ? 'Reintentar' : 'Ver más dudas'}</button>}
      </div>
    </div>
  )
}
