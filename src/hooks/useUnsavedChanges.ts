import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

/** Salida pendiente de confirmar, o null */
export type Leaving = { proceed: () => void; reset: () => void } | null

/**
 * Protege formularios al navegar, volver, recargar o cerrar la pestaña. Mientras se guarda (`busy`) no se puede salir.
 * `leaving` se pasa a UnsavedChangesDialog. Al recargar o cerrar la pestaña, el aviso es el del navegador: no admite otro.
 */
export function useUnsavedChanges(dirty: boolean, busy = false) {
  const saved = useRef(false)
  const blocker = useBlocker(() => (dirty || busy) && !saved.current)
  useEffect(() => {
    // Salir ahora no lo cancelaría: se guardaría igualmente
    if (blocker.state === 'blocked' && busy) blocker.reset()
  }, [blocker, busy])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => {
      if (saved.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  const leaving: Leaving = blocker.state === 'blocked' && !busy ? blocker : null
  return {
    leaving,
    /** `false` vuelve a proteger el formulario si la operación falla */
    markSaved: (value = true) => { saved.current = value },
  }
}
