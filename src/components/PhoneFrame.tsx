import { useEffect, useState, type CSSProperties } from 'react'
import { Outlet } from 'react-router-dom'
import './PhoneFrame.css'

const SCREEN_HEIGHT = 874
const MARGIN = 48

/** En escritorio muestra la app dentro de un marco de móvil; en móvil ocupa toda la pantalla. */
export function PhoneFrame() {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const update = () => setScale(Math.min(1, (window.innerHeight - MARGIN) / SCREEN_HEIGHT))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return (
    <div className="phone-stage">
      <div className="phone-frame" style={{ '--frame-scale': scale } as CSSProperties}>
        <Outlet />
      </div>
    </div>
  )
}
