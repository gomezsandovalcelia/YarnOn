import { ConfirmDialog } from '../../components/ConfirmDialog'

type DeletePostDialogProps = {
  name: string
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

/** La misma pregunta al borrar una publicación desde el detalle o al editarla. */
export function DeletePostDialog({ name, onConfirm, onClose }: DeletePostDialogProps) {
  return (
    <ConfirmDialog
      title="¿Seguro que quieres borrar esta publicación?"
      text={`«${name}» dejará de verse en YarnOn. Podrás deshacerlo justo después, desde tu perfil.`}
      confirmLabel="Sí, borrar"
      busyLabel="Borrando…"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
