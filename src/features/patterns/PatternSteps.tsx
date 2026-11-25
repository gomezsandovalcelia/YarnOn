import { Link } from 'react-router-dom'
import type { Pattern } from '../../data/demo'
import './PatternSteps.css'

/** Patrón escrito de una publicación: materiales y pasos. */
export function PatternSteps({ pattern }: { pattern: Pattern }) {
  return (
    <section className="pattern" aria-label="Patrón">
      <div className="pattern__box">
        <h2 className="pattern__title text-title">Materiales</h2>
        <ul className="pattern__materials text-body">
          {pattern.materials.map((m) => <li key={m}>{m}</li>)}
        </ul>
        <p className="pattern__size text-body"><strong>Medida:</strong> {pattern.size}</p>
      </div>
      {pattern.sections.map((section) => (
        <div key={section.title}>
          <h2 className="pattern__title text-title">{section.title}</h2>
          <ol className="pattern__steps text-body">
            {section.steps.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </div>
      ))}
      <Link className="pattern__help text-body" to="/app/patrones">¿Qué significan las abreviaturas?</Link>
    </section>
  )
}
