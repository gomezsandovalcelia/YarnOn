import { useId, type InputHTMLAttributes, type Ref } from 'react'
import './TextField.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  inputRef?: Ref<HTMLInputElement>
}

export function TextField({ label, placeholder = 'Escribe aquí...', inputRef, ...props }: TextFieldProps) {
  const id = useId()
  return (
    <div className="text-field">
      <label className="text-field__label text-body" htmlFor={id}>
        {label}
      </label>
      <input ref={inputRef} id={id} className="text-field__input text-body" placeholder={placeholder} {...props} />
    </div>
  )
}
