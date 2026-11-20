import type { ButtonHTMLAttributes } from 'react'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: string
  /** Tamaño en px al que se muestra el icono (en Figma los iconos de 24 se escalan) */
  size: number
  label: string
}

export function IconButton({ icon, size, label, style, ...props }: IconButtonProps) {
  return (
    <button aria-label={label} title={label} style={{ display: 'block', lineHeight: 0, flexShrink: 0, ...style }} {...props}>
      <img src={icon} alt="" width={size} height={size} />
    </button>
  )
}
