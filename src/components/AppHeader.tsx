import { useNavigate } from 'react-router-dom'
import { IconButton } from './IconButton'
import addPlus from '../assets/icons/add-plus.svg'
import bookmarkNav from '../assets/icons/bookmark-nav.svg'
import userCircle from '../assets/icons/user-circle.svg'
import logoUnderline from '../assets/icons/logo-underline.svg'
import profileUnderline from '../assets/icons/profile-underline.svg'
import logo from '../assets/logo.png'
import './AppHeader.css'

type AppHeaderProps = {
  /** Sección activa: se subraya el logo (inicio) o el icono de perfil; sin valor no se subraya nada (Buscar) */
  active?: 'inicio' | 'perfil'
  /** Al pulsar el logo estando ya en el inicio (p. ej. volver arriba) */
  onLogoClick?: () => void
}

export function AppHeader({ active, onLogoClick }: AppHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="app-header">
      <div className="app-header__left">
        <div className="app-header__icons">
          <IconButton icon={addPlus} size={47} label="Añadir publicación" onClick={() => navigate('/app/publicar')} />
          <IconButton icon={bookmarkNav} size={47} label="Guardados" onClick={() => navigate('/app/guardados')} />
        </div>
        <button
          className="app-header__logo"
          aria-label="Inicio"
          onClick={() => (active === 'inicio' && onLogoClick ? onLogoClick() : navigate('/app/inicio'))}
        >
          <span className="app-header__logo-crop">
            <img className="app-header__logo-img" src={logo} alt="YarnOn" />
          </span>
          {active === 'inicio' && <img className="app-header__logo-line" src={logoUnderline} alt="" width={123.065} height={1} />}
        </button>
      </div>
      <div className="app-header__profile">
        <IconButton icon={userCircle} size={34} label="Perfil" onClick={() => navigate('/app/perfil')} />
        {active === 'perfil' && <img className="app-header__profile-line" src={profileUnderline} alt="" width={39} height={1} />}
      </div>
    </header>
  )
}
