import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { IconButton } from '../../components/IconButton'
import { UserLink } from '../../components/UserLink'
import type { Result } from '../../data/results'
import closeCircle from '../../assets/icons/close-circle.svg'
import './ResultViewer.css'

type ResultViewerProps = {
  result: Result
  onClose: () => void
  /** Solo en tus proyectos: quitar la foto de la galería o devolverla */
  onToggleHidden?: () => Promise<void>
}

/** Foto ampliada de un resultado, con su nota y quién lo ha hecho. */
export function ResultViewer({ result, onClose, onToggleHidden }: ResultViewerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { ref.current?.showModal() }, [])

  const toggle = async () => {
    if (!onToggleHidden || busy) return
    setBusy(true); setError('')
    try { await onToggleHidden() }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  // En body: dentro de la publicación, arrastrar sobre la foto movería la pantalla de detrás
  return createPortal(
    <dialog ref={ref} className="result-viewer" aria-label={`Foto de ${result.author.username}`} onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current.close() }}>
      <div className="result-viewer__content">
        <header className="result-viewer__head">
          <UserLink user={result.author} className="result-viewer__author">
            <Avatar user={result.author} size={36} />
            <span className="text-boton">{result.author.username}</span>
          </UserLink>
          <IconButton icon={closeCircle} size={26} label="Cerrar" className="result-viewer__close" onClick={() => ref.current?.close()} />
        </header>
        <img className="result-viewer__img" src={result.image} alt={`${result.project.name}, hecho por ${result.author.username}`} />
        {result.note && <p className="result-viewer__note text-body">{result.note}</p>}
        {error && <p role="alert">{error}</p>}
        {onToggleHidden && <>
          {result.hidden && <p className="result-viewer__note text-body">Oculta: en esta galería solo la ves tú.</p>}
          <Button size="block" variant="secondary" aria-disabled={busy} onClick={() => void toggle()}>{result.hidden ? 'Volver a mostrar' : 'Quitar de la galería'}</Button>
        </>}
      </div>
    </dialog>,
    document.body,
  )
}
