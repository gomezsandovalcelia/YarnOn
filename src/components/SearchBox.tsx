import searchIcon from '../assets/icons/search.svg'
import closeCircle from '../assets/icons/close-circle.svg'
import './SearchBox.css'

type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
  className?: string
  label?: string
  placeholder?: string
}

/** Campo de búsqueda, compartido por Buscar, la guía de patrones y la cabecera de Inicio en pantallas anchas. */
export function SearchBox({ value, onChange, className = '', label = 'Buscar proyectos', placeholder = 'Buscar...' }: SearchBoxProps) {
  return (
    <label className={`search-box ${className}`}>
      <input
        className="search-box__input text-body"
        type="search"
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value ? (
        <button type="button" className="search-box__clear" aria-label="Borrar búsqueda" onClick={() => onChange('')}>
          <img src={closeCircle} alt="" width={24} height={24} />
        </button>
      ) : (
        <img src={searchIcon} alt="" width={24} height={24} />
      )}
    </label>
  )
}
