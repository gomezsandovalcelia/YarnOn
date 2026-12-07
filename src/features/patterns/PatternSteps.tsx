import { Link } from 'react-router-dom'
import type { Pattern } from '../../data/demo'
import './PatternSteps.css'

/** Patrón escrito de una publicación: materiales y pasos. Solo se muestra lo que se haya rellenado. */
export function PatternSteps({ pattern }: { pattern: Pattern }) {
  const { materials, size, sections } = pattern
  return (
    <section className="pattern" aria-label="Patrón">
      {(materials.length > 0 || size) && (
        <div className="pattern__box">
          {materials.length > 0 && (
            <>
              <h2 className="pattern__title text-title">Materiales</h2>
              <ul className="pattern__materials text-body">
                {materials.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </>
          )}
          {size && <p className="pattern__size text-body"><strong>Medida:</strong> {size}</p>}
        </div>
      )}
      {sections.map((section, index) => (
        <div key={index}>
          <h2 className="pattern__title text-title">{section.title || (sections.length > 1 ? `Parte ${index + 1}` : 'Pasos')}</h2>
          <ol className="pattern__steps text-body">
            {section.steps.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </div>
      ))}
      {sections.length > 0 && <Link className="pattern__help text-body" to="/app/patrones">¿Qué significan las abreviaturas?</Link>}
    </section>
  )
}
