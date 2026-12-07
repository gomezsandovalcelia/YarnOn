const DAY = 86_400_000
const time = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' })
const short = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const shortYear = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })
const full = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' })

/** Días del calendario local, contados en UTC para que el cambio de hora no altere la cuenta */
const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)

/**
 * «Hoy, 14:32», «Ayer, 14:32», «12 mar» o «12 mar 2025» si no es de este año. Con la hora y no con
 * «hace 5 min», que quedaría antiguo con la pantalla abierta.
 */
export function shortDate(date: Date, now = new Date()) {
  const days = dayNumber(now) - dayNumber(date)
  if (days === 0) return `Hoy, ${time.format(date)}`
  if (days === 1) return `Ayer, ${time.format(date)}`
  return (date.getFullYear() === now.getFullYear() ? short : shortYear).format(date)
}

export const fullDate = (date: Date) => full.format(date)
