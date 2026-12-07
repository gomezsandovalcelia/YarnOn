import type { Pattern } from '../../data/demo'
import { patternLength, patternLimits as max } from '../../../shared/pattern.mjs'

/** El patrón mientras se escribe: un material o un paso por línea */
export type PatternDraft = { materials: string; size: string; sections: { title: string; steps: string }[] }

export const emptySection = { title: '', steps: '' }

export function toDraft(pattern?: Pattern | null): PatternDraft {
  return {
    materials: pattern?.materials.join('\n') ?? '',
    size: pattern?.size ?? '',
    sections: pattern?.sections.length ? pattern.sections.map(s => ({ title: s.title, steps: s.steps.join('\n') })) : [emptySection],
  }
}

/** Sin líneas vacías ni viñetas de texto pegado. El asterisco se respeta: en los patrones marca repeticiones */
const lines = (text: string) => text.split(/\r?\n/).map(l => l.trim().replace(/^[-•–]\s+/, '')).filter(Boolean)

/** Patrón listo para enviar, o null si no se ha escrito nada. Lanza un error con lo que haya que corregir. */
export function fromDraft(draft: PatternDraft): Pattern | null {
  const materials = lines(draft.materials)
  const size = draft.size.trim()
  const sections = draft.sections.map(s => ({ title: s.title.trim(), steps: lines(s.steps) })).filter(s => s.title || s.steps.length)
  if (!materials.length && !size && !sections.length) return null

  const empty = sections.find(s => !s.steps.length)
  if (empty) throw new Error(`Escribe los pasos de «${empty.title}» o borra su título.`)
  if (materials.length > max.materials) throw new Error(`Puedes poner hasta ${max.materials} materiales.`)
  if (materials.some(m => m.length > max.material)) throw new Error(`Cada material puede tener hasta ${max.material} caracteres. Pon uno por línea.`)
  if (sections.some(s => s.steps.length > max.steps)) throw new Error(`Cada parte puede tener hasta ${max.steps} pasos.`)
  if (sections.some(s => s.steps.some(step => step.length > max.step))) throw new Error(`Cada paso puede tener hasta ${max.step} caracteres. Pon uno por línea.`)
  const pattern = { size, materials, sections }
  if (patternLength(pattern) > max.total) throw new Error(`El patrón es demasiado largo: caben ${max.total} caracteres.`)
  return pattern
}
