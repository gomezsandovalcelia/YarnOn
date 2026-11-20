import type { ButtonHTMLAttributes } from 'react'
import './Badge.css'

export type BadgeKind = 'nivel' | 'material' | 'grosor' | 'aguja'

type BadgeProps = {
  kind: BadgeKind
  children: string
  className?: string
}

export function Badge({ kind, children, className = '' }: BadgeProps) {
  return <span className={`badge badge--${kind} text-caption ${className}`}>{children}</span>
}

type BadgeButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind: BadgeKind
  selected: boolean
  children: string
}

/** Etiqueta seleccionable (pantalla "Añade los filtros") */
export function BadgeButton({ kind, selected, className = '', ...props }: BadgeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`badge badge--${kind} badge--button text-caption${selected ? ' is-selected' : ''} ${className}`}
      {...props}
    />
  )
}
