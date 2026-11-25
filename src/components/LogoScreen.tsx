import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useDragScroll } from '../hooks/useDragScroll'
import logo from '../assets/logo.svg'
import './LogoScreen.css'

type LogoScreenProps = {
  /** Móvil: distancia desde arriba (px de Figma) a la que empieza el contenido. En escritorio va centrado */
  contentTop: number
  children: ReactNode
}

/** Pantalla con el logo de YarnOn arriba y el contenido centrado debajo. */
export function LogoScreen({ contentTop, children }: LogoScreenProps) {
  const ref = useRef<HTMLDivElement>(null)
  useDragScroll(ref)
  return (
    <div className="logo-screen" ref={ref}>
      <img className="logo-screen__logo" src={logo} alt="YarnOn" width={220} height={53} />
      <div className="logo-screen__content" style={{ '--content-top': `${contentTop}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  )
}
