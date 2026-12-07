import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { DateLabel } from '../../components/DateLabel'
import { IconButton } from '../../components/IconButton'
import { StatusTag } from '../../components/StatusTag'
import { UserLink } from '../../components/UserLink'
import { archiveNotification, useNotifications, type Notification } from '../../data/NotificationsContext'
import { usePosts } from '../../data/PostsContext'
import { usePages } from '../../data/usePages'
import archiveIcon from '../../assets/icons/archive.svg'
import unarchiveIcon from '../../assets/icons/unarchive.svg'
import './NotificationList.css'

type NotificationListProps = {
  /** Las archivadas en vez de la bandeja */
  archived: boolean
  /** Al seguir un enlace de la lista */
  onNavigate?: () => void
}

/** Notificaciones de la cuenta, en la pantalla y en el panel de escritorio. */
export function NotificationList({ archived, onNavigate }: NotificationListProps) {
  const { items, next, loading, error, loadMore, reload, remove } = usePages<Notification>(`/account/notifications?box=${archived ? 'archived' : 'inbox'}`, 'notifications')
  const { count, refresh, markSeen } = useNotifications()
  const { getPost, refreshPost } = usePosts()
  const [status, setStatus] = useState('')
  const [actionError, setActionError] = useState('')
  const moving = useRef(new Set<string>())
  const listRef = useRef<HTMLDivElement>(null)

  // Se dan por vistas al mostrarlas, hasta la más reciente. Siguen marcadas como nuevas mientras se miran
  const newest = items[0]
  // Lista con la que ya cuadra el número: si después sube, es que ha llegado algo
  const [checked, setChecked] = useState<Notification[] | null>(null)
  useEffect(() => {
    if (loading || error || archived) return
    let active = true
    const done = newest?.unread ? markSeen(newest.createdAt) : refresh()
    // Si falla, seguirán como nuevas
    done.then(() => { if (active) setChecked(items) }, () => {})
    return () => { active = false }
  }, [items, loading])

  // Los proyectos se cargaron al entrar: puede faltar el comentario o el proyecto al que lleva
  useEffect(() => {
    const stale = items.filter(n => !getPost(n.project.id) || (n.type === 'comment' && n.unread)).map(n => n.project.id)
    for (const id of new Set(stale)) void refreshPost(id)
  }, [items])

  const move = async (id: string) => {
    if (moving.current.has(id)) return
    moving.current.add(id)
    setActionError(''); setStatus('')
    try {
      await archiveNotification(id, !archived)
      remove(id)
      setStatus(archived ? 'Notificación devuelta a la bandeja.' : 'Notificación archivada.')
      // El botón pulsado ya no existe
      listRef.current?.focus()
    } catch (e) { setActionError((e as Error).message) }
    finally { moving.current.delete(id) }
  }

  return (
    <div className="notification-list" ref={listRef} tabIndex={-1} aria-label={archived ? 'Notificaciones archivadas' : 'Bandeja de notificaciones'} role="group">
      {/* Ha llegado algo mientras se miraba la lista */}
      {!archived && !loading && checked === items && count > 0 && <Button size="block" variant="secondary" onClick={() => void reload()}>Ver las nuevas</Button>}
      {actionError && <p className="form-error text-body" role="alert">{actionError}</p>}
      <p className="visually-hidden" role="status">{status}</p>
      {loading && items.length === 0 && <p className="notification-list__note text-body" role="status">Cargando notificaciones…</p>}
      {!loading && !error && items.length === 0 && !next && (
        <p className="notification-list__note text-body">
          {archived ? 'No has archivado ninguna notificación.' : 'No tienes notificaciones. Aquí verás las dudas, los comentarios y las fotos que otras personas dejen en tus proyectos.'}
        </p>
      )}
      {items.length > 0 && (
        <ul className="notification-list__items">
          {items.map(n => <li key={n.id}><Item notification={n} archived={archived} onNavigate={onNavigate} onMove={() => void move(n.id)} /></li>)}
        </ul>
      )}
      {error && <p className="form-error text-body" role="alert">{error}</p>}
      {(next || error) && <button className="notification-list__more text-body" disabled={loading} onClick={() => void loadMore()}>{loading ? 'Cargando…' : error ? 'Reintentar' : 'Ver más notificaciones'}</button>}
    </div>
  )
}

/** Qué ha pasado y adónde lleva. `button`: cuando esperan algo de ti */
function describe({ type, project, asked, questionId, result }: Notification) {
  const post = `/app/publicacion/${project.id}`
  switch (type) {
    case 'question': return { title: 'Nueva duda', action: 'tiene una duda sobre', button: 'Ver duda', to: `/app/duda/${questionId}` }
    case 'answer': return { title: 'Nueva respuesta', action: asked ? 'ha respondido a tu duda sobre' : 'ha respondido en una duda sobre', to: `/app/duda/${questionId}` }
    case 'comment': return { title: 'Nuevo comentario', action: 'ha comentado', to: `${post}?comentarios=1` }
    case 'result': return { title: '¡Así le ha quedado!', action: 'ha compartido su foto de', to: post, state: { result: result?.id } }
  }
}

type ItemProps = { notification: Notification; archived: boolean; onNavigate?: () => void; onMove: () => void }

function Item({ notification: n, archived, onNavigate, onMove }: ItemProps) {
  const { title, action, button, to, state } = describe(n)
  return (
    <article className="notification" onClick={e => { if ((e.target as Element).closest('a')) onNavigate?.() }}>
      <UserLink user={n.author} className="notification__avatar"><Avatar user={n.author} size={45} /></UserLink>
      <div className="notification__body">
        <h2 className="notification__title text-title"><Link className="notification__link" to={to} state={state}>{title}</Link></h2>
        <p className="notification__text text-body"><strong>{n.author.username}</strong> {action} <strong>«{n.project.name}»</strong></p>
        {n.text && <p className="notification__excerpt text-body">{n.text}</p>}
        {n.result && <img className="notification__photo" src={n.result.image} alt="" loading="lazy" />}
        {/* Parte del enlace de la tarjeta: pulsarlo es pulsar el título */}
        {button && <span className="notification__button btn btn--secondary text-boton" aria-hidden="true">{button}</span>}
        <div className="notification__meta">
          {n.unread && <StatusTag>Nueva</StatusTag>}
          <DateLabel value={n.createdAt} />
        </div>
      </div>
      <IconButton icon={archived ? unarchiveIcon : archiveIcon} size={24} label={archived ? 'Devolver a la bandeja' : 'Archivar'} className="notification__move" onClick={onMove} />
    </article>
  )
}
