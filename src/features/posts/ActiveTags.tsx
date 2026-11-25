import { BadgeButton } from '../../components/Badge'
import { tagKinds, type Tags } from './FilterBlock'
import { tagKeys } from './tagParams'
import './ActiveTags.css'

type ActiveTagsProps = {
  tags: Tags
  onChange: (tags: Tags) => void
}

/** Filtros puestos, sobre los proyectos: al pulsar uno se quita. Sin filtros no ocupa sitio. */
export function ActiveTags({ tags, onChange }: ActiveTagsProps) {
  const active = tagKeys.filter((k) => tags[k])
  if (active.length === 0) return null
  return (
    <div className="active-tags" role="group" aria-label="Filtros puestos">
      {active.map((k) => (
        <BadgeButton key={k} kind={tagKinds[k]} selected aria-label={`Quitar filtro ${tags[k]}`} title="Quitar filtro" onClick={() => onChange({ ...tags, [k]: '' })}>
          {`${tags[k]}  ×`}
        </BadgeButton>
      ))}
    </div>
  )
}
