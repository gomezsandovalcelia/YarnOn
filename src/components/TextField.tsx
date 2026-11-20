import { useId, type InputHTMLAttributes } from 'react'
import './TextField.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

export function TextField({ label, placeholder = 'Escribe aquí...', ...props }: TextFieldProps) {
  const id = useId()
  return (
    <div className="text-field">
      <label className="text-field__label text-body" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="text-field__input text-body" placeholder={placeholder} {...props} />
    </div>
  )
}
