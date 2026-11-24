import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/Button'
import { IconButton } from '../../components/IconButton'
import { TextField } from '../../components/TextField'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { useDragScroll } from '../../hooks/useDragScroll'
import { loadImageFile } from '../../utils/image'
import { FiltersScreen, type Tags } from './FiltersScreen'
import { PostBadges } from './PostContent'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import addPlus from '../../assets/icons/add-plus.svg'
import './ProjectForm.css'

export type ProjectValues = Tags & {
  name: string
  description: string
  image: string
  files: string[]
}

type ProjectFormProps = {
  /** "Añade un proyecto" o "Edita un proyecto" */
  title: string
  initial: ProjectValues
  /** Encuadre de la imagen original (se ignora si se cambia la imagen) */
  imagePosition?: string
  onSubmit: (values: ProjectValues, imageChanged: boolean, markSaved: () => void) => Promise<void>
  onBack: () => void
}

/** Formulario de proyecto, compartido por "Añade un proyecto" y "Edita un proyecto". */
export function ProjectForm({ title, initial, imagePosition, onSubmit, onBack }: ProjectFormProps) {
  const [values, setValues] = useState(initial)
  const [imageChanged, setImageChanged] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const markSaved = useUnsavedChanges(JSON.stringify(values) !== JSON.stringify(initial) || imageLoading)

  const scrollRef = useRef<HTMLDivElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  useDragScroll(scrollRef)

  const set = (patch: Partial<ProjectValues>) => setValues((v) => ({ ...v, ...patch }))
  const canSubmit = !imageLoading && !submitting && values.image !== '' && values.name.trim() !== ''

  const onImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setImageLoading(true)
    try {
      if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error()
      set({ image: await loadImageFile(file) })
      setImageChanged(true)
    } catch { setError('Elige una imagen válida de hasta 10 MB.') }
    finally { setImageLoading(false) }
  }

  // La descripción crece con el texto
  const autoGrow = (el: HTMLTextAreaElement | null) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  return (
    <div className="project">
      <header className="project__header">
        <IconButton className="project__back" icon={chevronLeft} size={72} label="Volver sin guardar" onClick={onBack} />
        <h1 className="project__title text-h2">{title}</h1>
      </header>

      <div className="project__scroll" ref={scrollRef}>
        <div className="project__form">
          <p className="project__label text-body">Imagen</p>
          {values.image ? (
            <button className="project__image" onClick={() => imageInput.current?.click()} aria-label="Cambiar imagen">
              <img src={values.image} alt="" style={!imageChanged && imagePosition ? { objectPosition: imagePosition } : undefined} />
              <span className="project__image-hint text-caption">Cambiar imagen</span>
            </button>
          ) : (
            <button className="project__image-empty" onClick={() => imageInput.current?.click()}>
              <span className="text-caption">pulsa aquí</span>
              <img src={addPlus} alt="" width={24} height={24} />
            </button>
          )}
          <input ref={imageInput} type="file" accept="image/*" disabled={imageLoading} hidden onChange={onImage} />

          <TextField label="Nombre" maxLength={120} required placeholder="Escribe aquí el nombre..." value={values.name} onChange={(e) => set({ name: e.target.value })} />

          <label className="project__field">
            <span className="project__label text-body">Descripción</span>
            <textarea
              ref={autoGrow}
              className="project__textarea text-body"
              rows={1}
              maxLength={5000}
              placeholder="Texto"
              value={values.description}
              onChange={(e) => {
                set({ description: e.target.value })
                autoGrow(e.target)
              }}
            />
          </label>

          <Button size="block" variant="secondary" onClick={() => setShowFilters(true)}>
            Añadir etiquetas
          </Button>
          {(values.level || values.material || values.thickness || values.needle) && (
            <div className="project__badges">
              <PostBadges post={values} />
            </div>
          )}

          {error && <p role="alert">{error}</p>}
          {imageLoading && <p role="status">Preparando imagen…</p>}
          <Button size="block" className="project__submit" disabled={!canSubmit} onClick={async () => {
            if (!canSubmit) return
            setSubmitting(true); setError('')
            try { await onSubmit(values, imageChanged, markSaved) }
            catch (e) { setError((e as Error).message) }
            finally { setSubmitting(false) }
          }}>
            {submitting ? 'Guardando…' : 'Aceptar'}
          </Button>
          <div className="project__spacer" />
        </div>
      </div>

      {showFilters && (
        <FiltersScreen
          title={title}
          value={{ level: values.level, material: values.material, thickness: values.thickness, needle: values.needle }}
          onBack={() => setShowFilters(false)}
          onAccept={(tags) => {
            set(tags)
            setShowFilters(false)
          }}
        />
      )}
    </div>
  )
}
