import { emptyTags, type Tags } from './FilterBlock'

// Los filtros de Inicio y Buscar viajan en la URL para que al volver de una publicación sigan puestos
const paramNames: Record<keyof Tags, string> = { level: 'nivel', material: 'material', thickness: 'grosor', needle: 'aguja' }

export const tagKeys = Object.keys(emptyTags) as (keyof Tags)[]

export function tagsFromParams(params: URLSearchParams): Tags {
  const tags = { ...emptyTags }
  for (const k of tagKeys) tags[k] = params.get(paramNames[k]) ?? ''
  return tags
}

/** Copia de los parámetros con estos filtros; el resto se conserva */
export function paramsWithTags(params: URLSearchParams, tags: Tags): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const k of tagKeys) {
    if (tags[k]) next.set(paramNames[k], tags[k])
    else next.delete(paramNames[k])
  }
  return next
}
