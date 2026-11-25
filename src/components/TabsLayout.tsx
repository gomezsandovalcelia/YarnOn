import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { smoothBehavior } from '../utils/motion'
import { MainNav } from './MainNav'
import './TabsLayout.css'

const tabs = ['/app/inicio', '/app/buscar', '/app/guardados', '/app/perfil']

/**
 * Pantallas con navegación. En móvil y tableta solo la llevan las cuatro pestañas; en escritorio
 * la barra lateral está siempre. El contenedor que hace scroll en una pestaña se marca con data-tab-scroll.
 */
export function TabsLayout() {
  const { pathname } = useLocation()
  const ref = useRef<HTMLDivElement>(null)
  const current = pathname.replace(/\/+$/, '')

  return (
    <div className={`tabs${tabs.includes(current) ? '' : ' tabs--inner'}`} ref={ref}>
      <a className="skip-link text-boton" href="#contenido" onClick={(e) => { e.preventDefault(); ref.current?.querySelector<HTMLElement>('main')?.focus() }}>
        Saltar al contenido
      </a>
      <MainNav
        onReselect={() => ref.current?.querySelector('[data-tab-scroll]')?.scrollTo({ top: 0, behavior: smoothBehavior() })}
      />
      {/* key: repite la animación de entrada al cambiar de pantalla */}
      <main className="tabs__screen" key={pathname} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
