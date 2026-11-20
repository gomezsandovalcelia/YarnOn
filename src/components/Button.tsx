import type { ButtonHTMLAttributes } from 'react'
import './Button.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  /** "lg": botones del onboarding · "block": botones de 40 px a todo el ancho (formularios) */
  size?: 'lg' | 'block'
}

export function Button({ variant = 'primary', size = 'lg', className = '', ...props }: ButtonProps) {
  return <button className={`btn btn--${variant} btn--${size} text-boton ${className}`} {...props} />
}
