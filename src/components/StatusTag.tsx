import './StatusTag.css'

/** Marca corta de estado o de papel: «Nueva», «Resuelta», «Autoría». No es una etiqueta de proyecto (Badge). */
export function StatusTag({ children }: { children: string }) {
  return <span className="status-tag text-caption">{children}</span>
}
