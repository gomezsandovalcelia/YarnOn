import { useRef, useState, type PointerEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ProgressDots } from '../../components/ProgressDots'
import logo from '../../assets/logo.svg'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import chevronRight from '../../assets/icons/chevron-right-light.svg'
import { slides } from './slides'
import './Onboarding.css'

const SWIPE_THRESHOLD = 50

export function Onboarding() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [index, setIndex] = useState(() => {
    const step = Number(params.get('paso'))
    return Number.isInteger(step) ? Math.min(slides.length - 1, Math.max(0, step - 1)) : 0
  })
  const pointerStartX = useRef<number | null>(null)

  const slide = slides[index]
  const isLast = index === slides.length - 1

  const finish = () => navigate('/app/registro')
  const next = () => (isLast ? finish() : setIndex(index + 1))
  const prev = () => setIndex(Math.max(0, index - 1))

  const onPointerDown = (e: PointerEvent) => {
    // Arrastrar sobre un botón también lo pulsaría: contaría dos veces
    if ((e.target as Element).closest('a, button')) return
    pointerStartX.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (pointerStartX.current === null) return
    const dx = e.clientX - pointerStartX.current
    pointerStartX.current = null
    if (dx < -SWIPE_THRESHOLD && !isLast) setIndex(index + 1)
    if (dx > SWIPE_THRESHOLD) prev()
  }

  return (
    <div
      className="onboarding"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (pointerStartX.current = null)}
    >
      <header className="onboarding__header">
        <img className="onboarding__logo" src={logo} alt="YarnOn" draggable={false} />
        {/* En la última, "Empezar" ya hace lo mismo */}
        {!isLast && (
          <button className="onboarding__skip text-boton" onClick={finish}>
            Saltar
          </button>
        )}
      </header>

      <ProgressDots total={slides.length} current={index} />

      {/* aria-live fuera del key: al cambiar de paso se lee el texto nuevo */}
      <div className="onboarding__text" aria-live="polite">
        <div key={index} className="onboarding__copy">
          <h1 className="onboarding__title text-h1">{slide.title}</h1>
          <p className="onboarding__description text-body">{slide.description}</p>
        </div>
      </div>

      <div className="onboarding__art">
        <img key={index} className="onboarding__illustration" src={slide.image} alt="" style={{ scale: slide.scale }} draggable={false} />
      </div>

      <footer className="onboarding__footer">
        <div className="onboarding__buttons">
          {index > 0 && (
            <Button variant="secondary" className="onboarding__back" aria-label="Anterior" title="Anterior" onClick={prev}>
              <img src={chevronLeft} alt="" width={24} height={24} />
            </Button>
          )}
          <Button className="onboarding__next" onClick={next}>
            {isLast ? 'Empezar' : 'Siguiente'}
            <img src={chevronRight} alt="" width={24} height={24} />
          </Button>
        </div>
        <Link className="onboarding__login text-boton" to="/app/login" draggable={false}>
          Ya tengo cuenta
        </Link>
      </footer>
    </div>
  )
}
