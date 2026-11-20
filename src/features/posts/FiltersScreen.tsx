import { useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { IconButton } from '../../components/IconButton'
import { useDragScroll } from '../../hooks/useDragScroll'
import { FilterBlock, type Tags } from './FilterBlock'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import './FiltersScreen.css'

export type { Tags }

type FiltersScreenProps = {
  /** Título de la cabecera ("Añade un proyecto" / "Edita un proyecto") */
  title: string
  value: Tags
  onAccept: (tags: Tags) => void
  onBack: () => void
}

/** Pantalla "Añade los filtros" del formulario de proyecto. */
export function FiltersScreen({ title, value, onAccept, onBack }: FiltersScreenProps) {
  const [tags, setTags] = useState(value)
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  return (
    <div className="filters" ref={scrollRef}>
      <header className="filters__header">
        <IconButton className="filters__back" icon={chevronLeft} size={72} label="Volver" onClick={onBack} />
        <h1 className="filters__header-title text-h2">{title}</h1>
      </header>

      <p className="filters__subtitle">
        <span className="text-title">Añade los filtros</span>
        <span className="text-caption">Una opción por categoría. Pulsa otra vez para quitarla.</span>
      </p>

      <div className="filters__block">
        <FilterBlock value={tags} onChange={setTags} />
      </div>

      <Button size="block" className="filters__accept" onClick={() => onAccept(tags)}>
        Aceptar
      </Button>
    </div>
  )
}
