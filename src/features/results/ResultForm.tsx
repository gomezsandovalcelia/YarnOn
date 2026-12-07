import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ScreenHeader } from '../../components/ScreenHeader'
import { UnsavedChangesDialog } from '../../components/UnsavedChangesDialog'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { loadImageFile } from '../../utils/image'
import addPlus from '../../assets/icons/add-plus.svg'
import '../posts/ProjectForm.css'
import './ResultForm.css'

type ResultFormProps = {
  title: string
  projectName: string
  projectAuthor?: string
  initial: { image: string; note: string }
  onSubmit: (values: { image?: string; note: string }) => Promise<unknown>
  onDelete?: () => Promise<unknown>
  /** Adónde volver si no hay pantalla anterior */
  fallback: string
}

/** Formulario de «cómo me ha quedado»: la foto y una nota opcional. */
export function ResultForm({ title, projectName, projectAuthor, initial, onSubmit, onDelete, fallback }: ResultFormProps) {
  const [image, setImage] = useState(initial.image)
  const [note, setNote] = useState(initial.note)
  const [imageLoading, setImageLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const imageInput = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)
  const imageChanged = image !== initial.image
  const dirty = imageChanged || note !== initial.note || imageLoading
  const { markSaved, leaving } = useUnsavedChanges(dirty, busy)

  const goBack = useGoBack(fallback)

  const run = async (action: () => Promise<unknown>) => {
    if (busy) return
    setBusy(true); setError('')
    try { await action(); markSaved(); goBack() }
    catch (e) { setError((e as Error).message); setBusy(false) }
  }

  // El error se muestra en la propia pregunta
  const remove = async () => {
    if (busy || !onDelete) return
    setBusy(true)
    try { await onDelete(); markSaved(); goBack() }
    catch (e) { setBusy(false); throw e }
  }

  const onImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError(''); setImageLoading(true)
    try {
      if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error()
      setImage(await loadImageFile(file))
    } catch { setError('Elige una imagen válida de hasta 10 MB.') }
    finally { setImageLoading(false) }
  }

  return (
    <div className="project">
      <ScreenHeader title={title} backLabel="Volver sin guardar" onBack={goBack} />
      <div className="project__scroll" ref={scrollRef}>
        <div className="project__form">
          <div className="project__photo">
            {image ? (
              <button className="project__image" disabled={busy || imageLoading} onClick={() => imageInput.current?.click()} aria-label="Cambiar foto">
                <img src={image} alt="" />
                <span className="project__image-hint text-caption">Cambiar foto</span>
              </button>
            ) : (
              <button className="project__image-empty" disabled={busy || imageLoading} onClick={() => imageInput.current?.click()}>
                <img src={addPlus} alt="" width={28} height={28} />
                <span className="text-boton">Añade tu foto</span>
                <span className="project__hint text-caption">Hasta 10 MB</span>
              </button>
            )}
            <input ref={imageInput} type="file" accept="image/*" aria-label="Foto de cómo te ha quedado" hidden onChange={onImage} />
          </div>

          <div className="project__fields">
            <div className="result-form__project">
              <p className="result-form__name text-title">{projectName}</p>
              <p className="project__hint text-body">
                {projectAuthor ? `Proyecto de ${projectAuthor}. En tu perfil saldrá tu foto con su título y su descripción.` : 'El proyecto original ya no está disponible.'}
              </p>
            </div>

            <label className="project__field">
              <span className="project__label text-body">Nota (opcional)</span>
              <textarea
                className="project__textarea result-form__note text-body"
                rows={4}
                maxLength={500}
                disabled={busy}
                placeholder="Usé un hilo más fino y me ha salido más pequeño..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </label>

            {error && <p role="alert">{error}</p>}
            {imageLoading && <p role="status">Preparando imagen…</p>}
            <Button
              size="block"
              disabled={!image || !dirty || imageLoading || busy}
              onClick={() => void run(() => onSubmit({ ...(imageChanged ? { image } : {}), note: note.trim() }))}
            >
              {busy ? 'Guardando…' : onDelete ? 'Guardar cambios' : 'Compartir'}
            </Button>
            {onDelete && (
              <Button size="block" variant="danger-ghost" disabled={busy} onClick={() => setConfirming(true)}>
                Eliminar foto
              </Button>
            )}
            <div className="project__spacer" />
          </div>
        </div>
      </div>

      <UnsavedChangesDialog leaving={leaving} />
      {confirming && (
        <ConfirmDialog
          title="¿Seguro que quieres borrar esta foto?"
          text="Se quitará de tu perfil y del proyecto. No se puede deshacer."
          confirmLabel="Sí, borrar"
          busyLabel="Borrando…"
          onConfirm={remove}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
