import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

/** Protege formularios al navegar, volver, recargar o cerrar la pestaña. */
export function useUnsavedChanges(dirty: boolean) {
  const saved = useRef(false)
  const blocker = useBlocker(() => dirty && !saved.current)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('Tienes cambios sin guardar. ¿Quieres salir y descartarlos?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])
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
  return () => { saved.current = true }
}
