import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'
import './ConfirmDialog.css'

type ConfirmDialogProps = {
  title: string
  text: string
  cancelLabel?: string
  confirmLabel: string
  /** Texto del botón mientras se espera la respuesta */
  busyLabel?: string
  /** Si falla, el mensaje se muestra aquí y se puede reintentar */
  onConfirm: () => Promise<unknown> | void
  onClose: () => void
}

/** Pregunta antes de algo que hace perder datos: borrar o salir sin guardar. Se muestra al montarlo; cancelan el botón, Escape y pulsar fuera. */
export function ConfirmDialog({ title, text, cancelLabel = 'Cancelar', confirmLabel, busyLabel = confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // El foco va al primer botón, el de cancelar, para no perder nada con un Intro de más
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  const confirm = async () => {
    if (busy) return
    setBusy(true); setError('')
    try { await onConfirm() }
    catch (e) { setError((e as Error).message); setBusy(false) }
  }

  // Fuera de la pantalla: así no le afectan su `inert` ni su arrastre (useDragScroll)
  return createPortal(
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(e) => { if (busy) e.preventDefault() }}
      onClose={() => {
        const dialog = ref.current
        if (!dialog || dialog.open) return
        // Insistiendo con Escape el navegador lo cierra igualmente
        if (busy) dialog.showModal()
        else onClose()
      }}
      // El contenido va en .confirm__body: si el objetivo es el propio dialog, se ha pulsado fuera
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}
    >
      <div className="confirm__body">
        <h2 className="confirm__title text-title" id={`${id}-title`}>{title}</h2>
        <p className="confirm__text text-body" id={`${id}-text`}>{text}</p>
        {error && <p className="confirm__error form-error text-body" role="alert">{error}</p>}
        <div className="confirm__actions">
          <Button type="button" size="block" variant="secondary" disabled={busy} onClick={onClose}>{cancelLabel}</Button>
          <Button type="button" size="block" variant="danger" disabled={busy} onClick={() => void confirm()}>{busy ? busyLabel : confirmLabel}</Button>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
