import { useEffect, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import type { Tags } from './FilterBlock'
import { tagsFromParams } from './tagParams'

/**
 * Filtros de la pantalla, iniciados con los de la URL. Mandan los del estado: la URL tarda en cambiar y,
 * al pulsar varios seguidos, cada uno partiría de los anteriores. Con Atrás y Adelante manda la URL.
 */
export function useUrlTags() {
  const [params] = useSearchParams()
  const [tags, setTags] = useState<Tags>(() => tagsFromParams(params))
  const { key } = useLocation()
  const navigationType = useNavigationType()
  useEffect(() => {
    if (navigationType === 'POP') setTags(tagsFromParams(params))
  }, [key])
  return [tags, setTags] as const
}
