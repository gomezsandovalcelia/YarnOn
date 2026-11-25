import './ProgressDots.css'

type ProgressDotsProps = {
  total: number
  current: number
}

export function ProgressDots({ total, current }: ProgressDotsProps) {
  return (
    <div className="progress-dots" role="progressbar" aria-label="Paso" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current + 1}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`progress-dots__dot${i === current ? ' is-active' : ''}`} />
      ))}
    </div>
  )
}
