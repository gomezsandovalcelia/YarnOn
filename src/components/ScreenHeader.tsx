import { IconButton } from './IconButton'
import chevronLeft from '../assets/icons/chevron-left.svg'
import './ScreenHeader.css'

type ScreenHeaderProps = {
  title: string
  backLabel?: string
  onBack: () => void
}

/** Cabecera de las pantallas sin barra inferior: flecha para volver y título centrado. */
export function ScreenHeader({ title, backLabel = 'Volver', onBack }: ScreenHeaderProps) {
  return (
    <header className="screen-header">
      <IconButton type="button" className="screen-header__back" icon={chevronLeft} size={36} label={backLabel} onClick={onBack} />
      <h1 className="screen-header__title text-title">{title}</h1>
    </header>
  )
}
