import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { notificationsLabel, useNotifications } from '../data/NotificationsContext'
import { NotificationsPanel } from '../features/notifications/NotificationsPanel'
import { DESKTOP, useMediaQuery } from '../hooks/useMediaQuery'
import { CountBadge } from './CountBadge'
import logo from '../assets/logo.svg'
import './MainNav.css'

/** Iconos en línea para que tomen el color de la pestaña (currentColor) */
const icons = {
  inicio: <path d="M4 10.5L12 4L20 10.5V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V10.5ZM10 20V15H14V20" />,
  buscar: <path d="M15 15L21 21M10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10C17 13.866 13.866 17 10 17Z" />,
  guardados: <path d="M6 16.6854V7.2002C6 6.08009 6 5.51962 6.21799 5.0918C6.40973 4.71547 6.71547 4.40973 7.0918 4.21799C7.51962 4 8.08009 4 9.2002 4H14.8002C15.9203 4 16.4796 4 16.9074 4.21799C17.2837 4.40973 17.5905 4.71547 17.7822 5.0918C18 5.5192 18 6.07899 18 7.19691V16.6854C18 18.0462 18 18.7269 17.7959 19.1433C17.4176 19.9151 16.5885 20.3586 15.7364 20.2452C15.2767 20.1841 14.7098 19.8069 13.5773 19.0519C13.1266 18.7515 12.9013 18.6012 12.666 18.5181C12.2348 18.3656 11.7642 18.3656 11.333 18.5181C11.0981 18.6011 10.8737 18.7507 10.4248 19.0499L10.4221 19.0518C9.28964 19.8067 8.7234 20.1842 8.26367 20.2454C7.41157 20.3588 6.58245 19.9151 6.20412 19.1433C6 18.7268 6 18.0464 6 16.6854Z" />,
  perfil: <path d="M17.2166 19.3323C15.9349 17.9008 14.0727 17 12 17C9.92734 17 8.06492 17.9008 6.7832 19.3323M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" />,
  notificaciones: <path d="M18 9.5C18 6.18629 15.3137 3.5 12 3.5C8.68629 3.5 6 6.18629 6 9.5V13L4.5 16.5H19.5L18 13V9.5ZM9.75 19.5C10.2 20.4 11.05 21 12 21C12.95 21 13.8 20.4 14.25 19.5" />,
  publicar: <path d="M5 12H19M12 5V19" />,
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

/** En la pestaña abierta no se navega (se perdería la búsqueda): solo se vuelve arriba */
function reselect(e: MouseEvent, to: string, { onReselect }: MainNavProps) {
  // La dirección real: `current` tarda un instante en cambiar y se perdería un toque rápido de vuelta
  if (window.location.pathname.replace(/\/+$/, '') !== to || e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault()
  onReselect()
}

type TabProps = {
  to: string
  icon: ReactNode
  label: string
  /** Al abrirla el icono se rellena; si no, solo se engrosa */
  fill?: boolean
  /** Novedades: número sobre el icono. `name` es el nombre que las incluye */
  badge?: { count: number; name: string }
  /** Solo en la barra lateral de escritorio */
  desktop?: boolean
  /** Abre un panel en vez de navegar; el enlace queda para abrirlo en otra pestaña */
  panel?: { open: boolean; onOpen: (top: number) => void }
  onReselect: () => void
}

function Tab({ to, icon, label, fill, badge, desktop, panel, onReselect }: TabProps) {
  const name = badge?.name ?? label
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `main-nav__tab${fill ? ' main-nav__tab--fill' : ''}${desktop ? ' main-nav__tab--desktop' : ''}${isActive ? ' active' : ''}`}
      aria-label={name}
      title={name}
      draggable={false}
      aria-haspopup={panel ? 'dialog' : undefined}
      aria-expanded={panel?.open}
      onClick={(e) => {
        reselect(e, to, { onReselect })
        if (!panel || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        panel.onOpen(e.currentTarget.getBoundingClientRect().top)
      }}
    >
      <span className="main-nav__icon">
        <Icon>{icon}</Icon>
        {badge && <CountBadge count={badge.count} />}
      </span>
      <span className="main-nav__label text-boton">{label}</span>
    </NavLink>
  )
}

type MainNavProps = {
  /** Al pulsar la pestaña que ya está abierta */
  onReselect: () => void
}

/** Móvil y tableta: cápsula flotante abajo. Escritorio: barra lateral (solo cambia el CSS). */
export function MainNav({ onReselect }: MainNavProps) {
  const shared = { onReselect }
  const { count } = useNotifications()
  const desktop = useMediaQuery(DESKTOP)
  const { key } = useLocation()
  /** Alto al que sale el panel de notificaciones, si está abierto */
  const [panelTop, setPanelTop] = useState<number | null>(null)
  // Al cambiar de pantalla o estrechar la ventana
  useEffect(() => setPanelTop(null), [key, desktop])
  return (
    <nav className="main-nav" aria-label="Navegación principal">
      <Link to="/app/inicio" className="main-nav__logo" aria-label="YarnOn, ir a Inicio" draggable={false} onClick={(e) => reselect(e, '/app/inicio', shared)}>
        <img className="main-nav__logo-full" src={logo} alt="" />
        <img className="main-nav__logo-mark" src="/favicon.svg" alt="" />
      </Link>
      <div className="main-nav__bar">
        <Tab to="/app/inicio" icon={icons.inicio} label="Inicio" fill {...shared} />
        <Tab to="/app/buscar" icon={icons.buscar} label="Buscar" {...shared} />
        <Tab to="/app/guardados" icon={icons.guardados} label="Guardados" fill {...shared} />
        <Tab to="/app/notificaciones" icon={icons.notificaciones} label="Notificaciones" badge={{ count, name: notificationsLabel(count) }} desktop panel={{ open: panelTop !== null, onOpen: setPanelTop }} {...shared} />
        <Tab to="/app/perfil" icon={icons.perfil} label="Perfil" {...shared} />
      </div>
      <NavLink to="/app/publicar" className="main-nav__add" aria-label="Publicar" title="Publicar" draggable={false} onClick={(e) => reselect(e, '/app/publicar', shared)}>
        <Icon>{icons.publicar}</Icon>
        <span className="main-nav__label text-boton">Publicar</span>
      </NavLink>
      {panelTop !== null && <NotificationsPanel top={panelTop} onClose={() => setPanelTop(null)} />}
    </nav>
  )
}
