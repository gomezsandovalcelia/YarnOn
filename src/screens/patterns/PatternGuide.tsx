import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ScreenHeader } from '../../components/ScreenHeader'
import { SearchBox } from '../../components/SearchBox'
import { abbreviations, stitchGroups, type Stitch } from '../../data/stitches'
import { RoundDiagram, RowsDiagram, SampleRow } from '../../features/patterns/diagrams'
import { StitchSymbol } from '../../features/patterns/symbols'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { matchesPrefixes } from '../../utils/search'
import './PatternGuide.css'

const parts = [
  { id: 'puntos', label: 'Puntos' },
  { id: 'diagramas', label: 'Diagramas' },
  { id: 'escritos', label: 'Escritos' },
] as const

/** Cómo leer patrones: símbolos y abreviaturas, diagramas y patrones escritos (?parte=) */
export function PatternGuide() {
  const [params] = useSearchParams()
  const part = parts.find((p) => p.id === params.get('parte'))?.id ?? 'puntos'
  const scrollRef = useRef<HTMLDivElement>(null)
  useDragScroll(scrollRef)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [part])

  const goBack = useGoBack('/app/perfil')

  return (
    <div className="patterns" ref={scrollRef}>
      <div className="patterns__inner">
        <ScreenHeader title="Cómo leer patrones" onBack={goBack} />
        <nav className="patterns__parts" aria-label="Partes de la guía">
          {parts.map((p) => (
            <Link key={p.id} to={`?parte=${p.id}`} replace className="patterns__part text-boton" aria-current={p.id === part ? 'page' : undefined} draggable={false}>
              {p.label}
            </Link>
          ))}
        </nav>
        {part === 'puntos' && <Stitches />}
        {part === 'diagramas' && <Diagrams />}
        {part === 'escritos' && <Written />}
      </div>
    </div>
  )
}

function Stitches() {
  const [query, setQuery] = useState('')
  const groups = stitchGroups
    .map((g) => ({ ...g, stitches: g.stitches.filter((s) => matchesPrefixes([s.name, s.abbr, s.us, s.uk, ...(s.aliases ?? [])], query)) }))
    .filter((g) => g.stitches.length > 0)
  const abbrs = abbreviations.filter((a) => matchesPrefixes([a.abbr, a.en, a.meaning], query))
  const searching = query.trim() !== ''

  return (
    <>
      <SearchBox className="patterns__search" value={query} onChange={setQuery} label="Buscar un punto o una abreviatura" placeholder="Busca: punto alto, pb, hdc..." />
      {!searching && <p className="patterns__lead text-body">Toca un punto para ver cómo se hace. Bajo el nombre está su abreviatura en español y en los patrones en inglés.</p>}
      <p className="patterns__warning text-body">
        <strong>Ojo con el inglés:</strong> las mismas siglas cambian de significado. «dc» es un punto alto en EE. UU. y un punto bajo en Reino Unido. Busca en el patrón si usa «US terms» o «UK terms».
      </p>

      {groups.map((g) => (
        <section className="patterns__section" key={g.title}>
          <h2 className="patterns__title text-title">{g.title}</h2>
          {!searching && <p className="patterns__intro text-body">{g.intro}</p>}
          <div className="patterns__stitches">
            {g.stitches.map((s) => <StitchCard key={s.symbol} stitch={s} />)}
          </div>
        </section>
      ))}

      {abbrs.length > 0 && (
        <section className="patterns__section">
          <h2 className="patterns__title text-title">Otras abreviaturas</h2>
          <table className="patterns__table text-body">
            <thead>
              <tr><th scope="col">Español</th><th scope="col">Inglés</th><th scope="col">Significado</th></tr>
            </thead>
            <tbody>
              {abbrs.map((a) => <tr key={a.abbr}><th scope="row">{a.abbr}</th><td>{a.en}</td><td>{a.meaning}</td></tr>)}
            </tbody>
          </table>
        </section>
      )}

      {groups.length === 0 && abbrs.length === 0 && <p className="patterns__empty text-body" role="status">No encontramos «{query.trim()}». Prueba con el nombre del punto o mira la leyenda de tu patrón.</p>}
    </>
  )
}

function StitchCard({ stitch: s }: { stitch: Stitch }) {
  return (
    <details className="stitch">
      <summary className="stitch__head">
        <span className="stitch__tile"><StitchSymbol name={s.symbol} /></span>
        <span className="stitch__names">
          <span className="stitch__name text-boton">{s.name}</span>
          <span className="stitch__abbrs">
            <b>{s.abbr}</b>
            <span className="stitch__en">{s.us === s.uk ? `Inglés: ${s.us}` : `EE. UU.: ${s.us} · R. Unido: ${s.uk}`}</span>
          </span>
        </span>
      </summary>
      <div className="stitch__body text-body">
        <SampleRow name={s.symbol} label={`Así se dibuja una fila: ${s.name.toLowerCase()}`} />
        <ol className="stitch__steps">{s.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        {s.turning && <p><strong>Para empezar fila:</strong> {s.turning === 1 ? '1 cadeneta, que normalmente no cuenta como punto' : `${s.turning} cadenetas, que suelen contar como el primer punto`}.</p>}
        {s.note && <p>{s.note}</p>}
        {s.aliases && <p className="stitch__aliases">También: {s.aliases.join(', ')}.</p>}
      </div>
    </details>
  )
}

function Diagrams() {
  return (
    <>
      <p className="patterns__lead text-body">Un diagrama es el dibujo de la labor: cada símbolo es un punto y está colocado encima del punto en el que se teje. Antes de empezar, mira su leyenda.</p>
      <div className="patterns__columns">
        <section className="patterns__section">
          <h2 className="patterns__title text-title">En filas</h2>
          <p className="patterns__intro text-body">Se lee de abajo arriba, de ida y vuelta. Cada fila empieza en el lado del número, con sus cadenetas de subida.</p>
          <figure className="patterns__figure"><RowsDiagram /></figure>
          <dl className="patterns__reading text-body">
            <div><dt>Base</dt><dd>7 cad, más 3 cad para subir.</dd></div>
            <div><dt>Fila 1</dt><dd>1 pa en la 5.ª cad desde la aguja y 1 pa en cada cad hasta el final (7, contando las 3 cad). Girar.</dd></div>
            <div><dt>Fila 2</dt><dd>1 cad, que no cuenta, y 1 pb en cada p (7). Girar.</dd></div>
            <div><dt>Fila 3</dt><dd>3 cad, que cuentan como el primer pa, y 1 pa en cada uno de los 6 p siguientes (7).</dd></div>
          </dl>
        </section>
        <section className="patterns__section">
          <h2 className="patterns__title text-title">En círculo</h2>
          <p className="patterns__intro text-body">Se lee desde el centro hacia fuera, en sentido contrario a las agujas del reloj. Cada vuelta empieza en las cadenetas y se cierra con un punto raso: el puntito relleno.</p>
          <figure className="patterns__figure"><RoundDiagram /></figure>
          <dl className="patterns__reading text-body">
            <div><dt>Vuelta 1</dt><dd>En un anillo: 3 cad, que cuentan como 1 pa, y 11 pa. Cerrar con 1 pr en la 3.ª cad (12).</dd></div>
            <div><dt>Vuelta 2</dt><dd>3 cad, 1 pa en el mismo p y 2 pa en cada uno de los demás. Cerrar con 1 pr (24).</dd></div>
          </dl>
        </section>
      </div>
      <p className="patterns__warning text-body"><strong>¿Tejes con la izquierda?</strong> Lee las filas al revés y los círculos en el sentido de las agujas del reloj.</p>
    </>
  )
}

const marks = [
  { mark: '* … *', text: 'Repite lo que hay entre los asteriscos las veces que se indiquen.' },
  { mark: '[ … ] × 6', text: 'Lo mismo con corchetes: téjelo 6 veces.' },
  { mark: '( … ) en 1 p', text: 'Todos los puntos del paréntesis van en un único punto.' },
  { mark: '(18)', text: 'Al final de la línea: los puntos que debes tener. Cuéntalos antes de seguir.' },
  { mark: 'S (M, L)', text: 'Tallas. Si pone «20 (24, 28) pb» y haces la M, teje 24.' },
]

const example = [
  { line: 'V1: 6 pb en un AM (6)', text: 'Haz un anillo mágico y teje dentro 6 puntos bajos.' },
  { line: 'V2: 1 aum en cada p (12)', text: 'Teje 2 puntos bajos en cada punto: 6\u00a0×\u00a02\u00a0=\u00a012.' },
  { line: 'V3: *1 pb, 1 aum*, rep 6 veces (18)', text: '1 punto bajo en un punto y 2 en el siguiente. Cada repetición da 3 puntos: 3\u00a0×\u00a06\u00a0=\u00a018.' },
  { line: 'V4: 1 pb en cada p (18)', text: 'Un punto bajo en cada punto, sin aumentar.' },
  { line: 'V5: *1 pb, 1 dism*, rep 6 veces (12)', text: '1 punto bajo y después 2 cerrados juntos. Cada repetición da 2 puntos: 2\u00a0×\u00a06\u00a0=\u00a012.' },
]

function Written() {
  return (
    <>
      <p className="patterns__lead text-body">Un patrón escrito es una lista de filas o vueltas. Cada línea dice qué puntos tejer, dónde y cuántos debes tener al acabar.</p>
      <div className="patterns__columns">
        <section className="patterns__section">
          <h2 className="patterns__title text-title">Antes de empezar</h2>
          <ul className="patterns__list text-body">
            <li><strong>Material:</strong> el hilo, los metros y el número de aguja.</li>
            <li><strong>Abreviaturas:</strong> cada patrón tiene las suyas. Si las explica, manda su lista.</li>
            <li><strong>Muestra:</strong> «16 p y 18 f = 10 cm». Teje un cuadrado y mídelo. Si en 10 cm tienes más puntos, usa una aguja más gruesa; si tienes menos, una más fina.</li>
          </ul>
        </section>
        <section className="patterns__section">
          <h2 className="patterns__title text-title">Signos</h2>
          <dl className="patterns__reading patterns__reading--marks text-body">
            {marks.map((m) => <div key={m.mark}><dt>{m.mark}</dt><dd>{m.text}</dd></div>)}
          </dl>
        </section>
      </div>
      <section className="patterns__section">
        <h2 className="patterns__title text-title">Un ejemplo, línea a línea</h2>
        <p className="patterns__intro text-body">Una bolita de amigurumi, tejida en espiral sin cerrar las vueltas.</p>
        <ol className="patterns__example text-body">
          {example.map((e) => <li key={e.line}><code>{e.line}</code><span>{e.text}</span></li>)}
        </ol>
      </section>
    </>
  )
}
