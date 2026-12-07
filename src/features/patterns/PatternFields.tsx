import { useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { TextField } from '../../components/TextField'
import { patternLimits as max } from '../../../shared/pattern.mjs'
import { emptySection, type PatternDraft } from './patternDraft'
import './PatternFields.css'

type PatternFieldsProps = {
  value: PatternDraft
  onChange: (value: PatternDraft) => void
  /** Si la publicación ya tiene patrón, se ve desde el principio */
  startOpen: boolean
  /** Hace crecer un campo con su texto */
  autoGrow: (el: HTMLTextAreaElement | null) => void
}

/** Materiales, medida y pasos de una publicación. Todo es opcional. */
export function PatternFields({ value, onChange, startOpen, autoGrow }: PatternFieldsProps) {
  const [open, setOpen] = useState(startOpen)
  const [removing, setRemoving] = useState<number | null>(null)
  // Al abrirlo o añadir una parte, el cursor va a lo nuevo; al cargar la pantalla, no
  const focusNew = useRef<'materials' | 'section' | null>(null)
  // Identifica cada parte: al quitar una, las demás conservan su campo
  const [keys, setKeys] = useState(() => value.sections.map((_, i) => i))
  const nextKey = useRef(value.sections.length)

  if (!open) {
    return (
      <Button type="button" size="block" variant="secondary" onClick={() => { focusNew.current = 'materials'; setOpen(true) }}>
        Añadir materiales y pasos
      </Button>
    )
  }

  const { sections } = value
  const several = sections.length > 1
  const setSection = (index: number, patch: Partial<typeof emptySection>) =>
    onChange({ ...value, sections: sections.map((s, i) => i === index ? { ...s, ...patch } : s) })
  const remove = (index: number) => {
    setKeys(keys.filter((_, i) => i !== index))
    onChange({ ...value, sections: sections.filter((_, i) => i !== index) })
  }
  const focusIfNew = (el: HTMLElement | null, field: 'materials' | 'section') => {
    if (!el || focusNew.current !== field) return
    focusNew.current = null
    el.focus()
  }

  return (
    <fieldset className="pattern-fields">
      <legend className="pattern-fields__title text-title">Materiales y pasos (opcional)</legend>

      <label className="project__field">
        <span className="project__label text-body">Materiales, uno por línea</span>
        <textarea
          ref={(el) => { autoGrow(el); focusIfNew(el, 'materials') }}
          className="project__textarea text-body"
          rows={3}
          maxLength={5000}
          placeholder={'100 g de algodón medio\nAguja de 3,5 mm'}
          value={value.materials}
          onChange={(e) => { onChange({ ...value, materials: e.target.value }); autoGrow(e.target) }}
        />
      </label>

      <TextField label="Medida" maxLength={max.size} placeholder="Unos 12 cm de lado" value={value.size} onChange={(e) => onChange({ ...value, size: e.target.value })} />

      {sections.map((section, index) => (
        <div className={`pattern-fields__section${several ? ' is-part' : ''}`} key={keys[index]} role={several ? 'group' : undefined} aria-label={several ? `Parte ${index + 1}` : undefined}>
          {several && (
            <div className="pattern-fields__head">
              <p className="pattern-fields__part text-boton">Parte {index + 1}</p>
              <button
                type="button"
                className="pattern-fields__link text-body"
                aria-label={`Quitar la parte ${index + 1}`}
                onClick={() => (section.title.trim() || section.steps.trim() ? setRemoving(index) : remove(index))}
              >
                Quitar
              </button>
            </div>
          )}
          {(several || section.title) && (
            <TextField label="Título" maxLength={max.title} placeholder="Cuerpo, asa, flor..." value={section.title} onChange={(e) => setSection(index, { title: e.target.value })} inputRef={index === sections.length - 1 ? (el) => focusIfNew(el, 'section') : undefined} />
          )}
          <label className="project__field">
            <span className="project__label text-body">Pasos, uno por línea</span>
            <textarea
              ref={autoGrow}
              className="project__textarea text-body"
              rows={4}
              maxLength={max.total}
              placeholder={'V1: 6 pb en un AM (6)\nV2: 1 aum en cada punto (12)'}
              value={section.steps}
              onChange={(e) => { setSection(index, { steps: e.target.value }); autoGrow(e.target) }}
            />
          </label>
        </div>
      ))}

      {sections.length < max.sections && (
        <button
          type="button"
          className="pattern-fields__link pattern-fields__add text-body"
          onClick={() => {
            focusNew.current = 'section'
            setKeys([...keys, nextKey.current++])
            onChange({ ...value, sections: [...sections, emptySection] })
          }}
        >
          + Añadir otra parte
        </button>
      )}

      {removing !== null && (
        <ConfirmDialog
          title={`¿Quitar la parte ${removing + 1}?`}
          text="Se borrarán su título y sus pasos."
          confirmLabel="Sí, quitar"
          onConfirm={() => { remove(removing); setRemoving(null) }}
          onClose={() => setRemoving(null)}
        />
      )}
    </fieldset>
  )
}
