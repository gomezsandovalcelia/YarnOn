import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ProgressDots } from '../../components/ProgressDots'
import chevronLeft from '../../assets/icons/chevron-left.svg'
import { slides } from './slides'
import './Onboarding.css'

const FRAME_CENTER = 201 // mitad del frame de 402 px
const SWIPE_THRESHOLD = 50

/** Posición absoluta centrada horizontalmente respecto al frame de Figma. */
function boxStyle(box: { top: number; left: number; width: number; height: number }): CSSProperties {
  return {
    top: box.top,
    left: `calc(50% + ${box.left - FRAME_CENTER}px)`,
    width: box.width,
    height: box.height,
  }
}

export function Onboarding() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [index, setIndex] = useState(() => Math.min(slides.length - 1, Math.max(0, Number(params.get('paso') ?? 1) - 1)))
  const pointerStartX = useRef<number | null>(null)

  const slide = slides[index]
  const isLast = index === slides.length - 1

  const finish = () => navigate('/app/registro')
  const next = () => (isLast ? finish() : setIndex(index + 1))
  const prev = () => setIndex(Math.max(0, index - 1))

  const onPointerDown = (e: PointerEvent) => {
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
    <div className="onboarding" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
      <div key={index} className="onboarding__slide">
        <img
          className="onboarding__glow"
          src={slide.image}
          alt=""
          aria-hidden
          draggable={false}
          style={{ ...boxStyle(slide.glow), opacity: slide.glow.opacity }}
        />
        <img
          className="onboarding__illustration"
          src={slide.image}
          alt=""
          draggable={false}
          style={boxStyle(slide.illustration)}
        />

        <div className="onboarding__text">
          <h1 className="onboarding__title text-h1">{slide.title}</h1>
          <p className="onboarding__description text-title">{slide.description}</p>
        </div>
      </div>

      <header className="onboarding__header">
        {index > 0 && (
          <button className="onboarding__back" onClick={prev} aria-label="Anterior">
            <img src={chevronLeft} alt="" width={57} height={57} />
          </button>
        )}
        <ProgressDots total={slides.length} current={index} />
      </header>

      <footer className="onboarding__footer">
        <Button variant="ghost" className="onboarding__skip" onClick={finish}>
          Saltar
        </Button>
        <Button className="onboarding__next" onClick={next}>
          {isLast ? 'Empezar' : 'Siguiente'}
        </Button>
      </footer>
    </div>
  )
}
