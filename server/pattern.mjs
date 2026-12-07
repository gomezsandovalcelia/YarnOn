import { z } from 'zod'
import { patternLength, patternLimits as max } from '../shared/pattern.mjs'

const line = limit => z.string().trim().min(1, 'El patrón tiene una línea vacía.').max(limit, 'Una línea del patrón es demasiado larga.')

/** Patrón escrito: materiales, medida y pasos. `null` lo quita. */
export const patternSchema = z.object({
  size: z.string().trim().max(max.size, 'La medida es demasiado larga.'),
  materials: z.array(line(max.material)).max(max.materials, `Puedes poner hasta ${max.materials} materiales.`),
  sections: z.array(z.object({
    title: z.string().trim().max(max.title, 'El título de una parte es demasiado largo.'),
    steps: z.array(line(max.step)).min(1, 'Cada parte del patrón necesita pasos.').max(max.steps, `Cada parte puede tener hasta ${max.steps} pasos.`),
  })).max(max.sections, `El patrón puede tener hasta ${max.sections} partes.`),
}).refine(p => p.size || p.materials.length || p.sections.length, 'El patrón está vacío.')
  .refine(p => patternLength(p) <= max.total, 'El patrón es demasiado largo.').nullable()
