import { useId, useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { questionLimits } from '../../../shared/questions.mjs'
import { Button } from '../../components/Button'
import { ScreenHeader } from '../../components/ScreenHeader'
import { SelectField } from '../../components/SelectField'
import { TextAreaField } from '../../components/TextAreaField'
import { UnsavedChangesDialog } from '../../components/UnsavedChangesDialog'
import { validYouTube, YouTubeField, youtubeError } from '../../components/YouTubeField'
import type { Post } from '../../data/demo'
import { usePosts } from '../../data/PostsContext'
import { createQuestion } from '../../data/questions'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import './Questions.css'

export function AskQuestion() {
  const { id = '' } = useParams()
  const { getPost, isMine } = usePosts()
  const post = getPost(id)
  if (!post) return <Navigate to="/app/inicio" replace />
  if (isMine(post)) return <Navigate to={`/app/publicacion/${id}`} replace />
  return <AskForm post={post} />
}

// Las opciones de un desplegable no parten línea
const short = (text: string) => (text.length > 60 ? `${text.slice(0, 60).trimEnd()}…` : text)

function AskForm({ post }: { post: Post }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [video, setVideo] = useState('')
  const [videoInvalid, setVideoInvalid] = useState(false)
  const errorId = useId()
  /** «sección-paso», o vacío */
  const [step, setStep] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  const { markSaved, leaving } = useUnsavedChanges(!!text.trim() || !!video.trim() || !!step, busy)
  const goBack = useGoBack(`/app/publicacion/${post.id}`)
  const sections = post.pattern?.sections ?? []

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !text.trim()) return
    if (!validYouTube(video)) { setVideoInvalid(true); setError(youtubeError); return }
    const [section, index] = step.split('-').map(Number)
    setBusy(true); setError('')
    try {
      const { question } = await createQuestion(post.id, { text: text.trim(), youtubeUrl: video.trim(), step: step ? { section, step: index, text: sections[section]?.steps[index] ?? '' } : null })
      markSaved()
      // La pregunta sustituye al formulario: Atrás lleva al proyecto
      navigate(`/app/duda/${question.id}`, { replace: true })
    } catch (e) { setError((e as Error).message); setBusy(false) }
  }

  const options = (section: number) => sections[section].steps.map((s, i) => <option key={i} value={`${section}-${i}`}>{`${i + 1}. ${short(s)}`}</option>)

  return (
    <div className="question-screen" ref={scrollRef}>
      <ScreenHeader title="Preguntar una duda" backLabel="Volver sin preguntar" onBack={goBack} />
      <form className="question-screen__body question-form" onSubmit={submit}>
        <div>
          <p className="question-form__project text-title">{post.name}</p>
          <p className="question-form__help text-body">Proyecto de {post.author.username}. Tu duda será pública: podrá leerla y responderla cualquier persona.</p>
        </div>
        <TextAreaField
          label="Tu duda"
          hint={`Hasta ${questionLimits.question} caracteres`}
          required
          rows={5}
          maxLength={questionLimits.question}
          readOnly={busy}
          placeholder="En la vuelta 6 no me cuadran los puntos…"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        {sections.length > 0 && (
          <SelectField label="Vuelta o paso (opcional)" disabled={busy} value={step} onChange={e => setStep(e.target.value)}>
            <option value="">Sin indicar</option>
            {sections.length === 1 ? options(0) : sections.map((s, i) => <optgroup key={i} label={s.title || `Parte ${i + 1}`}>{options(i)}</optgroup>)}
          </SelectField>
        )}
        <YouTubeField
          readOnly={busy}
          enterKeyHint="send"
          value={video}
          aria-invalid={videoInvalid || undefined}
          aria-describedby={videoInvalid ? errorId : undefined}
          onChange={e => { setVideo(e.target.value); setVideoInvalid(false); setError('') }}
        />
        {error && <p id={errorId} className="form-error text-body" role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={busy || !text.trim()}>{busy ? 'Publicando…' : 'Publicar duda'}</Button>
      </form>
      <UnsavedChangesDialog leaving={leaving} />
    </div>
  )
}
