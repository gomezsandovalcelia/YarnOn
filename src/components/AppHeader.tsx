import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo.svg'
import { SearchBox } from './SearchBox'
import './AppHeader.css'

type AppHeaderProps = {
  onLogoClick: () => void
  /** A la derecha */
  children?: ReactNode
}

/** Cabecera de Inicio. Móvil: el logo · tableta: logo y buscador · escritorio: buscador (el logo está en la barra lateral). */
export function AppHeader({ onLogoClick, children }: AppHeaderProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  return (
    <header className="app-header">
      <button className="app-header__logo" aria-label="Inicio" onClick={onLogoClick}>
        <img className="app-header__logo-img" src={logo} alt="YarnOn" />
      </button>
      <form
        className="app-header__search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (query.trim()) navigate(`/app/buscar?${new URLSearchParams({ q: query.trim() })}`)
        }}
      >
        <SearchBox value={query} onChange={setQuery} />
      </form>
      {children}
    </header>
  )
}
