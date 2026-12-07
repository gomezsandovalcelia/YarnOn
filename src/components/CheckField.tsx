import { useId, type InputHTMLAttributes } from 'react'
import './CheckField.css'

type CheckFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
  hint?: string
}

/** Casilla nativa con su texto: una preferencia que se activa o desactiva. */
export function CheckField({ label, hint, ...props }: CheckFieldProps) {
  const id = useId()
  return (
    <div className="check-field">
      <label className="check-field__row text-body">
        <input type="checkbox" className="check-field__input" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
        {label}
      </label>
      {hint && <p className="check-field__hint text-caption" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}
