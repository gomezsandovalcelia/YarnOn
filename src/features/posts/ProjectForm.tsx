import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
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
import fileUpload from '../../assets/icons/file-upload.svg'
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
  onSubmit: (values: ProjectValues, imageChanged: boolean) => void
  onBack: () => void
}

/** Formulario de proyecto, compartido por "Añade un proyecto" y "Edita un proyecto". */
export function ProjectForm({ title, initial, imagePosition, onSubmit, onBack }: ProjectFormProps) {
  const [values, setValues] = useState(initial)
  const [imageChanged, setImageChanged] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [error, setError] = useState('')
  const markSaved = useUnsavedChanges(JSON.stringify(values) !== JSON.stringify(initial) || imageLoading)

  const scrollRef = useRef<HTMLDivElement>(null)
  const imageInput = useRef<HTMLInputElement>(null)
  const filesInput = useRef<HTMLInputElement>(null)
  useDragScroll(scrollRef)

  const set = (patch: Partial<ProjectValues>) => setValues((v) => ({ ...v, ...patch }))
  const canSubmit = !imageLoading && values.image !== '' && values.name.trim() !== ''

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

  const addFiles = (list: FileList | null) => {
    const names = Array.from(list ?? [], (f) => f.name)
    setValues((v) => ({ ...v, files: [...v.files, ...names.filter((n) => !v.files.includes(n))] }))
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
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

          <div className="project__field project__field--files">
            <span className="project__label text-body">Subir archivos</span>
            <div
              className={`project__files${dragOver ? ' is-drag-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              {values.files.length > 0 ? (
                <>
                  <ul className="project__files-list text-boton">
                    {values.files.map((f) => (
                      <li key={f}>
                        {f}
                        <button
                          className="project__file-remove"
                          aria-label={`Quitar ${f}`}
                          onClick={() => set({ files: values.files.filter((x) => x !== f) })}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button className="project__files-add text-caption" onClick={() => filesInput.current?.click()}>
                    + Añadir archivo
                  </button>
                </>
              ) : (
                <button className="project__files-empty" onClick={() => filesInput.current?.click()}>
                  <span className="text-caption">Arrastra aquí tus archivos</span>
                  <img src={fileUpload} alt="" width={24} height={24} />
                </button>
              )}
            </div>
            <input
              ref={filesInput}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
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
          <Button size="block" className="project__submit" disabled={!canSubmit} onClick={() => { if (!canSubmit) return; markSaved(); onSubmit(values, imageChanged) }}>
            Aceptar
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
