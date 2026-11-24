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
import type { Attachment } from '../../data/demo'
import { youtubeId } from '../../../shared/youtube.mjs'

export type ProjectValues = Tags & {
  name: string
  description: string
  image: string
  files: string[]
  youtubeUrl: string
  attachments: Attachment[]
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
  const [filesLoading, setFilesLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const filesInput = useRef<HTMLInputElement>(null)
  const readingFiles = useRef(false)
  const markSaved = useUnsavedChanges(JSON.stringify(values) !== JSON.stringify(initial) || imageLoading || filesLoading)

  const scrollRef = useRef<HTMLDivElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  useDragScroll(scrollRef)

  const set = (patch: Partial<ProjectValues>) => setValues((v) => ({ ...v, ...patch }))
  const canSubmit = !imageLoading && !filesLoading && !submitting && values.image !== '' && values.name.trim() !== ''
  const addFiles = async (files: FileList | null) => {
    if (!files || readingFiles.current || submitting) return
    readingFiles.current = true
    setFilesLoading(true); setError('')
    try {
      const selected = Array.from(files)
      if (selected.length + values.attachments.length > 3) throw new Error('Puedes adjuntar hasta 3 patrones.')
      const attachments = await Promise.all(selected.map(async file => {
        if (!/\.(pdf|png|jpe?g|webp)$/i.test(file.name)) throw new Error('Selecciona patrones en PDF, PNG, JPG o WebP.')
        if (!file.size || file.size > 3 * 1024 * 1024) throw new Error('Cada patrón debe ocupar entre 1 byte y 3 MB.')
        if (file.name.length > 160) throw new Error('El nombre del archivo no puede superar 160 caracteres.')
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result).split(',')[1])
          reader.onerror = () => reject(new Error('No se pudo leer el archivo. Vuelve a seleccionarlo.'))
          reader.readAsDataURL(file)
        })
        return { name: file.name, size: file.size, mime: file.type, data }
      }))
      setValues(v => ({ ...v, attachments: [...v.attachments, ...attachments] }))
    } catch (e) { setError((e as Error).message) }
    finally { readingFiles.current = false; setFilesLoading(false) }
  }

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

          <TextField label="Enlace de YouTube (opcional)" type="url" placeholder="https://www.youtube.com/watch?v=..." maxLength={2048} value={values.youtubeUrl} onChange={e => { set({ youtubeUrl: e.target.value }); setError('') }} />
          <div className="project__field">
            <p className="project__label text-body">Patrones adjuntos (opcional)</p>
            <p className="text-caption">Hasta 3 archivos PDF, PNG, JPG o WebP. Máximo 3 MB por archivo.</p>
            <div className={`project__files${dragOver ? ' is-drag-over' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); void addFiles(e.dataTransfer.files) }}>
              <ul className="project__files-list">
                {values.attachments.map((file, index) => <li key={file.id ?? `${file.name}-${index}`}>
                  <span>{file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)</span>
                  <button type="button" className="project__file-remove" disabled={filesLoading || submitting} aria-label={`Quitar ${file.name}`} onClick={() => set({ attachments: values.attachments.filter((_, i) => i !== index) })}>×</button>
                </li>)}
              </ul>
              <button type="button" className="project__files-add" disabled={filesLoading || submitting || values.attachments.length >= 3} onClick={() => filesInput.current?.click()}>
                {filesLoading ? 'Preparando archivos…' : 'Selecciona o arrastra tus patrones aquí'}
              </button>
              <input ref={filesInput} aria-label="Subir patrones" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" multiple hidden disabled={filesLoading || submitting} onChange={e => { void addFiles(e.target.files); e.target.value = '' }} />
            </div>
          </div>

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
            if (values.youtubeUrl.trim() && !youtubeId(values.youtubeUrl)) { setError('Introduce un enlace válido a un vídeo de YouTube.'); return }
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
