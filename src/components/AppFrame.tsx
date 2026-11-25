import { Outlet } from 'react-router-dom'
import { useRouteAnnounce } from '../hooks/useRouteAnnounce'
import './AppFrame.css'

/** Ocupa toda la ventana. Cada pantalla se adapta a su ancho (ver hooks/useMediaQuery). */
export function AppFrame() {
  useRouteAnnounce()
  return (
    <div className="app-frame">
      <Outlet />
    </div>
  )
}

/** Pantallas sin barra de navegación. */
export function PlainLayout() {
  return <main className="plain-screen" tabIndex={-1}><Outlet /></main>
}
