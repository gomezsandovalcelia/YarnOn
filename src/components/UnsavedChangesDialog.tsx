import type { Leaving } from '../hooks/useUnsavedChanges'
import { ConfirmDialog } from './ConfirmDialog'

/** Pregunta al salir de un formulario con cambios. Va junto a useUnsavedChanges. */
export function UnsavedChangesDialog({ leaving }: { leaving: Leaving }) {
  if (!leaving) return null
  return (
    <ConfirmDialog
      title="¿Salir sin guardar?"
      text="Tienes cambios sin guardar. Si sales ahora, se perderán."
      cancelLabel="Seguir editando"
      confirmLabel="Salir sin guardar"
      onConfirm={leaving.proceed}
      onClose={leaving.reset}
    />
  )
}
