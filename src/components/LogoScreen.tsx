import { useRef, type ReactNode } from 'react'
import { useDragScroll } from '../hooks/useDragScroll'
import logo from '../assets/logo.png'
import './LogoScreen.css'

type LogoScreenProps = {
  /** Distancia desde arriba del frame (px de Figma) a la que empieza el contenido */
  contentTop: number
  children: ReactNode
}

/** Pantalla con el logo de YarnOn arriba y el contenido centrado debajo. */
export function LogoScreen({ contentTop, children }: LogoScreenProps) {
  const ref = useRef<HTMLDivElement>(null)
  useDragScroll(ref)
  return (
    <div className="logo-screen" ref={ref}>
      <img className="logo-screen__logo" src={logo} alt="YarnOn" width={263} height={175} />
      <div className="logo-screen__content" style={{ paddingTop: contentTop }}>
        {children}
      </div>
    </div>
  )
}
