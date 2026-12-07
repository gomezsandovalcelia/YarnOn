import { useId, type Ref, type TextareaHTMLAttributes } from 'react'
import './TextField.css'

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  /** Ayuda o límite, bajo el campo */
  hint?: string
  inputRef?: Ref<HTMLTextAreaElement>
}

/** Campo de varias líneas con etiqueta. Crece con el texto. */
export function TextAreaField({ label, hint, inputRef, rows = 3, ...props }: TextAreaFieldProps) {
  const id = useId()
  return (
    <div className="text-field">
      <label className="text-field__label text-body" htmlFor={id}>{label}</label>
      <textarea ref={inputRef} id={id} rows={rows} className="text-field__input text-field__input--area text-body" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p className="text-field__hint text-caption" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}
