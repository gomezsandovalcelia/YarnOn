import { fullDate, shortDate } from '../utils/date'
import './DateLabel.css'

type DateLabelProps = {
  /** Fecha ISO de la API. Sin ella, o si no es válida, no se muestra nada */
  value?: string
  className?: string
}

/** Cuándo se publicó algo. La fecha y la hora completas salen al pasar el ratón. */
export function DateLabel({ value, className = '' }: DateLabelProps) {
  const date = new Date(value ?? '')
  if (Number.isNaN(date.getTime())) return null
  return <time className={`date-label text-caption ${className}`} dateTime={date.toISOString()} title={fullDate(date)}>{shortDate(date)}</time>
}
