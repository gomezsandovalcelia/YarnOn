import { useEffect, useRef } from 'react'
import { Button } from '../../components/Button'
import { ScreenHeader } from '../../components/ScreenHeader'
import { useDragScroll } from '../../hooks/useDragScroll'
import { FilterBlock, type Tags } from './FilterBlock'
import './FiltersScreen.css'

export type { Tags }

type FiltersScreenProps = {
  /** Título de la cabecera ("Añade un proyecto" / "Edita un proyecto") */
  title: string
  value: Tags
  onChange: (tags: Tags) => void
  onAccept: () => void
  onBack: () => void
}

/** Pantalla "Añade los filtros" del formulario de proyecto. */
export function FiltersScreen({ title, value, onChange, onAccept, onBack }: FiltersScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  useEffect(() => { scrollRef.current?.focus() }, [])

  return (
    <div className="filters" ref={scrollRef} role="dialog" aria-label="Añade los filtros" tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape') onBack() }}>
      <ScreenHeader title={title} onBack={onBack} />

      <p className="filters__subtitle">
        <span className="text-title">Añade los filtros</span>
        <span className="text-caption">Una opción por categoría. Pulsa otra vez para quitarla.</span>
      </p>

      <div className="filters__block">
        <FilterBlock value={value} onChange={onChange} />
      </div>

      <Button size="block" className="filters__accept" onClick={onAccept}>
        Aceptar
      </Button>
    </div>
  )
}
