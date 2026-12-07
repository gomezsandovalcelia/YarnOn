import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

const APP = 'YarnOn'

// Mientras carga la pantalla, o si no tiene título propio
const titles: [RegExp, string][] = [
  [/\/inicio$/, 'Inicio'], [/\/buscar$/, 'Buscar'], [/\/guardados$/, 'Guardados'], [/\/perfil$/, 'Perfil'],
  [/\/onboarding$/, 'Te damos la bienvenida'], [/\/login$/, 'Iniciar sesión'], [/\/registro$/, 'Crear cuenta'], [/\/publicar$/, 'Publicar'],
  [/\/editar$/, 'Editar proyecto'], [/\/preguntar$/, 'Preguntar una duda'], [/\/duda\//, 'Duda'], [/\/dudas$/, 'Mis dudas'], [/\/notificaciones$/, 'Notificaciones'], [/\/publicacion\//, 'Proyecto'], [/\/usuario\//, 'Perfil'],
  [/\/ajustes$/, 'Ajustes'], [/\/patrones$/, 'Cómo leer patrones'],
]

/** Al cambiar de pantalla pone su título en la pestaña y, si el foco se ha perdido con la anterior, lo lleva al contenido. */
export function useRouteAnnounce() {
  const { pathname } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    const path = pathname.replace(/\/+$/, '')
    const title = document.querySelector('main h1')?.textContent?.trim() || titles.find(([re]) => re.test(path))?.[1]
    document.title = title ? `${title} · ${APP}` : APP
    if (!first.current && document.activeElement === document.body && !document.querySelector('dialog[open]')) {
      document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
    }
    first.current = false
  }, [pathname])

  useEffect(() => () => { document.title = APP }, [])
}
