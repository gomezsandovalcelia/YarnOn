import './CountBadge.css'

/** Número sobre un icono, hasta «9+» para no taparlo. Decorativo: el nombre del control debe decir también cuántas hay. */
export function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return <span className="count-badge text-caption" aria-hidden="true">{count > 9 ? '9+' : count}</span>
}
