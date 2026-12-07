import { Link } from 'react-router-dom'
import { notificationsLabel, useNotifications } from '../data/NotificationsContext'
import { CountBadge } from './CountBadge'
import bell from '../assets/icons/bell.svg'
import './NotificationsBell.css'

/** Campana de la cabecera de Inicio. En escritorio no sale: está en la barra lateral. */
export function NotificationsBell() {
  const { count } = useNotifications()
  const label = notificationsLabel(count)
  return (
    <Link className="notifications-bell" to="/app/notificaciones" aria-label={label} title={label} draggable={false}>
      <span className="notifications-bell__icon">
        <img src={bell} alt="" width={26} height={26} />
        <CountBadge count={count} />
      </span>
    </Link>
  )
}
