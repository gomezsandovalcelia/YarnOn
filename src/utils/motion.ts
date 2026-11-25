/** Desplazamiento animado, salvo que el sistema pida reducir el movimiento. */
export function smoothBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
