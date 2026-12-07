import { useId, type SelectHTMLAttributes } from 'react'
import './TextField.css'

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string }

/** Desplegable nativo con etiqueta. Las opciones van como hijos. */
export function SelectField({ label, ...props }: SelectFieldProps) {
  const id = useId()
  return (
    <div className="text-field">
      <label className="text-field__label text-body" htmlFor={id}>{label}</label>
      <select id={id} className="text-field__input text-field__input--select text-body" {...props} />
    </div>
  )
}
