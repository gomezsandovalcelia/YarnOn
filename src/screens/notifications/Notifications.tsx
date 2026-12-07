import { useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ScreenHeader } from '../../components/ScreenHeader'
import { NotificationList } from '../../features/notifications/NotificationList'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useScrollMemory } from '../../hooks/useScrollMemory'
import './Notifications.css'

/** Lo que otras personas han hecho en tus proyectos y tus dudas. */
export function Notifications() {
  const [params] = useSearchParams()
  const archived = params.get('ver') === 'archivadas'
  const scrollRef = useRef<HTMLDivElement>(null)
  const goBack = useGoBack('/app/inicio')
  useDragScroll(scrollRef)
  useScrollMemory(scrollRef, useLocation().key)

  return (
    <div className="notifications" ref={scrollRef}>
      <ScreenHeader title="Notificaciones" onBack={goBack} />
      <nav className="notification-tabs notifications__tabs" aria-label="Qué notificaciones ver">
        {/* replace: Atrás sale de la pantalla, no va a la otra lista */}
        <Link className="notification-tabs__item text-boton" to="/app/notificaciones" replace aria-current={archived ? undefined : 'page'}>Bandeja</Link>
        <Link className="notification-tabs__item text-boton" to="/app/notificaciones?ver=archivadas" replace aria-current={archived ? 'page' : undefined}>Archivadas</Link>
      </nav>
      <NotificationList key={String(archived)} archived={archived} />
    </div>
  )
}
