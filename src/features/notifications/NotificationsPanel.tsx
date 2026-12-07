import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { NotificationList } from './NotificationList'
import './NotificationsPanel.css'

type NotificationsPanelProps = {
  /** Alto en la ventana del botón que lo abre, para salir a su lado */
  top: number
  onClose: () => void
}

/** Panel de notificaciones junto a la barra lateral. Solo en escritorio. */
export function NotificationsPanel({ top, onClose }: NotificationsPanelProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [archived, setArchived] = useState(false)

  // Modal nativo, como los filtros de Inicio: retiene el foco, se cierra con Escape y lo devuelve al botón
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return createPortal(
    <dialog
      ref={ref}
      className="notifications-panel"
      style={{ '--panel-top': `${top}px` } as CSSProperties}
      aria-label="Notificaciones"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El contenido va en un <div>: solo el fondo tiene como destino el propio <dialog>
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="notifications-panel__content">
        <header className="notifications-panel__head">
          <div className="notification-tabs">
            <button type="button" className="notification-tabs__item text-boton" aria-pressed={!archived} onClick={() => setArchived(false)}>Bandeja</button>
            <button type="button" className="notification-tabs__item text-boton" aria-pressed={archived} onClick={() => setArchived(true)}>Archivadas</button>
          </div>
          <Link className="notifications-panel__all text-body" to={`/app/notificaciones${archived ? '?ver=archivadas' : ''}`} onClick={onClose}>Ver todas</Link>
        </header>
        <div className="notifications-panel__list">
          <NotificationList key={String(archived)} archived={archived} onNavigate={onClose} />
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
