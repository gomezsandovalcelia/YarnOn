import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../data/AuthContext'
import { Button } from './Button'
import { TextField } from './TextField'
import './SessionDialog.css'

/**
 * Sesión caducada, o sustituida por otra cuenta en otra pestaña. Se muestra encima de la pantalla sin
 * quitarla: al volver a entrar con la misma cuenta, lo que se estuviera escribiendo sigue ahí.
 */
export function SessionDialog() {
  const { user, interrupted, login, leave, retry } = useAuth()
  const ref = useRef<HTMLDialogElement>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const changed = interrupted === 'changed'

  const show = () => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input[type=password]')?.focus()
  }

  useLayoutEffect(() => {
    const dialog = ref.current
    show()
    return () => dialog?.close()
  }, [])

  // Con Atrás y Adelante puede abrirse otro panel: este debe quedar encima
  const { key } = useLocation()
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      ref.current?.close()
      show()
    })
    return () => cancelAnimationFrame(frame)
  }, [key])

  if (!user) return null

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true); setError('')
    try { await login(user.email, password) }
    catch (e) { setError((e as Error).message); setBusy(false) }
  }

  return (
    <dialog
      ref={ref}
      className="session-dialog"
      aria-labelledby="session-dialog-title"
      onCancel={(e) => e.preventDefault()}
      // Insistiendo con Escape el navegador lo cierra igualmente: hay que elegir una opción
      onClose={show}
    >
      <h2 className="session-dialog__title text-title" id="session-dialog-title">{changed ? 'Has entrado con otra cuenta' : 'Tu sesión ha caducado'}</h2>
      <p className="session-dialog__text text-body">
        {changed
          ? `En este navegador hay otra cuenta abierta, y esta pantalla es de ${user.username}. Tu último cambio no se ha guardado en ninguna de las dos.`
          : 'Escribe tu contraseña para seguir donde estabas. No has perdido lo que estabas escribiendo.'}
      </p>
      <form className="session-dialog__form" onSubmit={onSubmit}>
        <TextField label="Correo" type="email" autoComplete="username" readOnly value={user.email} />
        <TextField label="Contraseña" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="session-dialog__error" role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={!password || busy}>{busy ? 'Entrando…' : changed ? `Volver a ${user.username}` : 'Seguir donde estaba'}</Button>
      </form>
      <Button variant="ghost" size="block" disabled={busy} onClick={changed ? retry : leave}>{changed ? 'Usar la otra cuenta y descartar' : 'Salir y descartar'}</Button>
    </dialog>
  )
}
