import { useLayoutEffect, useRef } from 'react'
import { Button } from '../../components/Button'
import { IconButton } from '../../components/IconButton'
import { FilterBlock, emptyTags, type Tags } from '../../features/posts/FilterBlock'
import { tagKeys } from '../../features/posts/tagParams'
import closeCircle from '../../assets/icons/close-circle.svg'
import './FeedFilters.css'

type FeedFiltersProps = {
  value: Tags
  /** Proyectos que cumplen los filtros */
  count: number
  onChange: (tags: Tags) => void
  onClose: () => void
}

/** Filtros de Inicio, aplicados al momento. Móvil: panel desde abajo · pantallas anchas: bajo el botón. */
export function FeedFilters({ value, count, onChange, onClose }: FeedFiltersProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // Modal nativo: retiene el foco y se cierra con Escape. Layout: así se cierra antes de quitarse y devuelve el foco al botón
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="feed-filters"
      aria-labelledby="feed-filters-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El contenido va en un <div>: solo el fondo tiene como destino el propio <dialog>
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="feed-filters__panel">
        <div className="feed-filters__head">
          <h2 className="feed-filters__title text-title" id="feed-filters-title">Filtros</h2>
          <IconButton icon={closeCircle} size={24} label="Cerrar filtros" className="feed-filters__close" onClick={onClose} />
        </div>
        <div className="feed-filters__body">
          <FilterBlock value={value} onChange={onChange} />
        </div>
        <div className="feed-filters__foot">
          <Button type="button" size="block" variant="secondary" aria-disabled={!tagKeys.some((k) => value[k])} onClick={() => onChange(emptyTags)}>
            Quitar todos
          </Button>
          <Button type="button" size="block" onClick={onClose}>
            <span aria-live="polite">{count === 0 ? 'Sin proyectos' : count === 1 ? 'Ver 1 proyecto' : `Ver ${count} proyectos`}</span>
          </Button>
        </div>
      </div>
    </dialog>
  )
}
