import { BadgeButton, type BadgeKind } from '../../components/Badge'
import { tagOptions } from '../../data/demo'
import './FilterBlock.css'

export type Tags = { level: string; material: string; thickness: string; needle: string }

export const emptyTags: Tags = { level: '', material: '', thickness: '', needle: '' }

const sections: { key: keyof Tags; title: string; kind: BadgeKind }[] = [
  { key: 'level', title: 'Nivel', kind: 'nivel' },
  { key: 'material', title: 'Tipo de material', kind: 'material' },
  { key: 'thickness', title: 'Tipo de grosor', kind: 'grosor' },
  { key: 'needle', title: 'Tipo de aguja', kind: 'aguja' },
]

export const tagKinds: Record<keyof Tags, BadgeKind> = { level: 'nivel', material: 'material', thickness: 'grosor', needle: 'aguja' }

type FilterBlockProps = {
  value: Tags
  onChange: (tags: Tags) => void
}

/** Bloque "Filtro" del UI Kit: una etiqueta por categoría (pulsa otra vez para quitarla). */
export function FilterBlock({ value, onChange }: FilterBlockProps) {
  const pick = (key: keyof Tags, option: string) => onChange({ ...value, [key]: value[key] === option ? '' : option })

  return (
    <div className="filter-block">
      {sections.map((s) => (
        <section key={s.key} className="filter-block__section">
          <div className="filter-block__head">
            <h3 className="filter-block__title text-boton">{s.title}</h3>
            <span className="filter-block__hint text-caption">{value[s.key] || 'Elige una'}</span>
          </div>
          <div className="filter-block__options" role="group" aria-label={s.title}>
            {tagOptions[s.key].map((option) => (
              <BadgeButton key={option} kind={s.kind} selected={value[s.key] === option} onClick={() => pick(s.key, option)}>
                {option}
              </BadgeButton>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
