import type { ButtonHTMLAttributes } from 'react'
import './Button.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** "danger" borra; "danger-ghost" es el botón que abre la pregunta */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost'
  /** "lg": botones del onboarding · "block": botones de 44 px a todo el ancho (formularios) */
  size?: 'lg' | 'block'
}

export function Button({ variant = 'primary', size = 'lg', className = '', ...props }: ButtonProps) {
  return <button className={`btn btn--${variant} btn--${size} text-boton ${className}`} {...props} />
}
