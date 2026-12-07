import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { questionLimits } from '../../../shared/questions.mjs'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { DateLabel } from '../../components/DateLabel'
import { ScreenHeader } from '../../components/ScreenHeader'
import { StatusTag } from '../../components/StatusTag'
import { TextAreaField } from '../../components/TextAreaField'
import { UnsavedChangesDialog } from '../../components/UnsavedChangesDialog'
import { UserLink } from '../../components/UserLink'
import { YarnLoader } from '../../components/YarnLoader'
import { validYouTube, YouTubeField, youtubeError } from '../../components/YouTubeField'
import { YouTubeVideo } from '../../components/YouTubeVideo'
import { ApiError } from '../../data/api'
import { useAuth } from '../../data/AuthContext'
import type { User } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { createAnswer, deleteAnswer, deleteQuestion, getQuestion, markQuestionSeen, setQuestionResolved, type Answer, type Question } from '../../data/questions'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import './Questions.css'

/** Una duda con sus respuestas. */
export function QuestionDetail() {
  const { id = '' } = useParams()
  // También al llegar otra vez a la misma, desde una notificación: puede haber respuestas nuevas
  const { key } = useLocation()
  return <Thread key={`${id}-${key}`} id={id} />
}

function Thread({ id }: { id: string }) {
  const navigate = useNavigate()
  const { profile } = usePosts()
  const { entries } = useAuth()
  const [question, setQuestion] = useState<Question | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [accepts, setAccepts] = useState(true)
  const [error, setError] = useState('')
  /** Ya no existe, o se ha borrado su proyecto: reintentar no sirve */
  const [gone, setGone] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [text, setText] = useState('')
  const [video, setVideo] = useState('')
  const [videoInvalid, setVideoInvalid] = useState(false)
  const sendErrorId = useId()
  const [busy, setBusy] = useState(false)
  const [sendError, setSendError] = useState('')
  const [status, setStatus] = useState('')
  const [resolving, setResolving] = useState(false)
  const [resolveError, setResolveError] = useState('')
  /** Lo que se va a borrar: la duda o una respuesta */
  const [removing, setRemoving] = useState<'question' | Answer | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const answersTitle = useRef<HTMLHeadingElement>(null)
  useDragScroll(scrollRef)
  useScrollMemory(scrollRef, useLocation().key)
  const { markSaved, leaving } = useUnsavedChanges(!!text.trim() || !!video.trim(), busy)
  const goBack = useGoBack(question ? `/app/publicacion/${question.project.id}` : '/app/inicio')

  useEffect(() => {
    // Con la duda ya abierta, volver a entrar no debe recargarla
    if (question) return
    let active = true
    setError('')
    getQuestion(id).then(data => {
      if (!active) return
      setQuestion(data.question); setAnswers(data.answers); setAccepts(data.accepts)
      // Si falla, seguirá como novedad
      if (data.question.unread) markQuestionSeen(data.question).catch(() => {})
    }, e => {
      if (!active) return
      setError((e as Error).message)
      setGone(e instanceof ApiError && e.status === 404)
    })
    return () => { active = false }
  }, [id, entries, attempt])

  const header = <ScreenHeader title="Duda" onBack={goBack} />
  if (!question) return (
    <div className="question-screen" ref={scrollRef}>
      {header}
      {error ? (
        <div className="question-screen__body">
          <p className="form-error text-body" role="alert">{error}</p>
          {!gone && <Button size="block" variant="secondary" onClick={() => setAttempt(n => n + 1)}>Reintentar</Button>}
        </div>
      ) : <YarnLoader label="Cargando duda…" />}
    </div>
  )

  const { project } = question
  const asked = question.author.id === profile.id
  const owner = project.author.id === profile.id

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !text.trim()) return
    if (!validYouTube(video)) { setVideoInvalid(true); setSendError(youtubeError); return }
    setBusy(true); setSendError(''); setStatus('')
    try {
      const { answer } = await createAnswer(question.id, { text: text.trim(), youtubeUrl: video.trim() })
      setAnswers(list => [...list, answer])
      setText(''); setVideo(''); setStatus('Respuesta publicada.')
    } catch (e) { setSendError((e as Error).message) }
    finally { setBusy(false) }
  }

  const toggleResolved = async () => {
    if (resolving) return
    const resolved = !question.resolved
    setResolving(true); setResolveError(''); setStatus('')
    try {
      await setQuestionResolved(question.id, resolved)
      setQuestion({ ...question, resolved })
      setStatus(resolved ? 'Duda marcada como resuelta.' : 'Duda abierta de nuevo.')
    } catch (e) { setResolveError((e as Error).message) }
    finally { setResolving(false) }
  }

  const remove = async () => {
    if (removing === 'question') {
      await deleteQuestion(question.id)
      markSaved()
      setRemoving(null)
      goBack()
    } else if (removing) {
      await deleteAnswer(removing.id)
      setAnswers(list => list.filter(a => a.id !== removing.id))
      setRemoving(null)
      setStatus('Respuesta borrada.')
      // El botón que abrió la pregunta ya no existe
      requestAnimationFrame(() => answersTitle.current?.focus())
    }
  }

  return (
    <div className="question-screen" ref={scrollRef}>
      {header}
      <div className="question-screen__body">
        <article className="question">
          <Link className="question__project text-body" to={`/app/publicacion/${project.id}`}>Sobre «{project.name}», de {project.author.username}</Link>
          <Entry user={question.author} date={question.createdAt}>
            <p className="question__text text-body">{question.text}</p>
            <YouTubeVideo url={question.youtubeUrl} title={`Vídeo de la duda de ${question.author.username}`} />
            {question.step && (
              <blockquote className="question__step">
                <p className="text-caption">{question.step.section ? `${question.step.section}, paso ${question.step.number}` : `Paso ${question.step.number}`}</p>
                <p className="text-body">{question.step.text}</p>
              </blockquote>
            )}
            {question.resolved && <p className="question__state"><StatusTag>Resuelta</StatusTag></p>}
          </Entry>
          {resolveError && <p className="form-error text-body" role="alert">{resolveError}</p>}
          {asked && <Button size="block" variant="secondary" aria-disabled={resolving} onClick={() => void toggleResolved()}>{resolving ? 'Guardando…' : question.resolved ? 'Volver a abrir' : 'Marcar como resuelta'}</Button>}
          {(asked || owner) && <Button size="block" variant="danger-ghost" onClick={() => setRemoving('question')}>Borrar duda</Button>}
        </article>

        <section className="question-answers" aria-label="Respuestas">
          <h2 className="question-answers__title text-title" ref={answersTitle} tabIndex={-1}>Respuestas{answers.length > 0 && ` (${answers.length})`}</h2>
          {answers.length === 0 && <p className="question__note text-body">Todavía no hay respuestas.{accepts && !asked && ' Si sabes la solución, escríbela aquí.'}</p>}
          {answers.length > 0 && (
            <ul className="question-answers__list">
              {answers.map(a => (
                <li key={a.id}>
                  <Entry user={a.author} date={a.createdAt} tag={a.author.id === project.author.id ? 'Autor/a' : a.author.id === question.author.id ? 'Preguntó' : undefined}>
                    <p className="question__text text-body">{a.text}</p>
                    <YouTubeVideo url={a.youtubeUrl} title={`Vídeo de la respuesta de ${a.author.username}`} />
                    {(a.author.id === profile.id || owner) && <button className="question__remove text-caption" aria-label={`Borrar la respuesta de ${a.author.username}`} onClick={() => setRemoving(a)}>Borrar</button>}
                  </Entry>
                </li>
              ))}
            </ul>
          )}
          <p className={status ? 'question__note text-body' : 'visually-hidden'} role="status">{status}</p>

          {accepts ? (
            <form className="question-form" onSubmit={submit}>
              <TextAreaField label="Tu respuesta" required maxLength={questionLimits.answer} readOnly={busy} placeholder="Escribe tu respuesta…" value={text} onChange={e => { setText(e.target.value); setStatus('') }} />
              <YouTubeField
                readOnly={busy}
                enterKeyHint="send"
                value={video}
                aria-invalid={videoInvalid || undefined}
                aria-describedby={videoInvalid ? sendErrorId : undefined}
                onChange={e => { setVideo(e.target.value); setVideoInvalid(false); setSendError(''); setStatus('') }}
              />
              {sendError && <p id={sendErrorId} className="form-error text-body" role="alert">{sendError}</p>}
              <Button type="submit" size="block" disabled={busy || !text.trim()}>{busy ? 'Publicando…' : 'Responder'}</Button>
            </form>
          ) : (
            <p className="question__note text-body">{owner ? 'Ahora no aceptas dudas, así que no admiten respuestas. Puedes cambiarlo en los ajustes de tu perfil.' : 'Quien publicó este proyecto no acepta dudas ahora. Las respuestas anteriores se pueden seguir leyendo.'}</p>
          )}
        </section>
      </div>

      <UnsavedChangesDialog leaving={leaving} />
      {removing && (
        <ConfirmDialog
          title={removing === 'question' ? '¿Seguro que quieres borrar esta duda?' : '¿Seguro que quieres borrar esta respuesta?'}
          text={removing === 'question' && answers.length > 0 ? 'Se borrará con todas sus respuestas. No se puede deshacer.' : 'No se puede deshacer.'}
          confirmLabel="Sí, borrar"
          busyLabel="Borrando…"
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  )
}

type EntryProps = { user: User; date: string; tag?: string; children: ReactNode }

/** Quién escribe, cuándo y qué. */
function Entry({ user, date, tag, children }: EntryProps) {
  return (
    <div className="question-entry">
      <div className="question-entry__meta">
        <UserLink user={user} className="question-entry__author text-boton">
          <Avatar user={user} size={36} />
          <span>{user.username}</span>
        </UserLink>
        {tag && <StatusTag>{tag}</StatusTag>}
        <DateLabel value={date} />
      </div>
      {children}
    </div>
  )
}
