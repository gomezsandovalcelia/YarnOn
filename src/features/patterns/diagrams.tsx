import type { ReactNode } from 'react'
import type { SymbolName } from '../../data/stitches'
import { Chain, Post, SingleCrochet, SlipStitch, TurningChain } from './symbols'
import './diagrams.css'

const STEP = 22
const COLUMNS = 7
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

function At({ x, y, children }: { x: number; y: number; children?: ReactNode }) {
  return <g transform={`translate(${x} ${y})`}>{children}</g>
}

/** Puntos que tienen fila de muestra, con su altura y sus cadenetas de subida */
const rows: Partial<Record<SymbolName, { draw?: ReactNode; units: number; turning: number }>> = {
  ch: { units: 0, turning: 0 },
  slst: { draw: <SlipStitch y={-4} />, units: 1, turning: 0 },
  sc: { draw: <SingleCrochet />, units: 1.2, turning: 1 },
  hdc: { draw: <Post units={2} />, units: 2, turning: 2 },
  dc: { draw: <Post units={3} />, units: 3, turning: 3 },
  tr: { draw: <Post units={4} />, units: 4, turning: 4 },
  dtr: { draw: <Post units={5} />, units: 5, turning: 5 },
}

/** Una fila del punto sobre la cadeneta de base, con las cadenetas de subida a la derecha. Nada si el punto no forma filas. */
export function SampleRow({ name, label }: { name: SymbolName; label: string }) {
  const row = rows[name]
  if (!row) return null
  // Desde el punto medio, las cadenetas de subida ocupan el sitio del primer punto
  const counts = row.turning > 1
  const top = row.units * 12 + 14
  return (
    <svg className="diagram diagram--row" viewBox={`-14 ${-top} ${COLUMNS * STEP + 24} ${top + 10}`} role="img" aria-label={label}>
      {range(COLUMNS).map((i) => <At key={i} x={i * STEP} y={0}><Chain /></At>)}
      {row.draw && range(counts ? COLUMNS - 1 : COLUMNS).map((i) => <At key={i} x={i * STEP} y={-7}>{row.draw}</At>)}
      {row.turning > 0 && <At x={(counts ? COLUMNS - 1 : COLUMNS - 0.3) * STEP} y={counts ? -7 : -2}><TurningChain count={row.turning} /></At>}
    </svg>
  )
}

/** Número de la fila y sentido en que se lee */
function RowLabel({ x, y, n, to }: { x: number; y: number; n: number; to: 'left' | 'right' }) {
  const s = to === 'left' ? -1 : 1
  return (
    <At x={x} y={y}>
      <text className="diagram__number" x={-s * 9} y={5}>{n}</text>
      <path d={`M0 0H${s * 13}M${s * 8} -5L${s * 13} 0L${s * 8} 5`} />
    </At>
  )
}

/** Tres filas de ida y vuelta: altos, bajos y altos */
export function RowsDiagram() {
  const end = (COLUMNS - 1) * STEP
  const tall = (y: number, n: number) => (
    <g className="diagram__odd">
      {range(COLUMNS - 1).map((i) => <At key={i} x={i * STEP} y={y}><Post units={3} /></At>)}
      <At x={end} y={y}><TurningChain count={3} /></At>
      <RowLabel x={end + 32} y={y - 18} n={n} to="left" />
    </g>
  )
  return (
    <svg className="diagram" viewBox="-62 -112 244 124" role="img" aria-label="Diagrama de tres filas. La 1 y la 3, de puntos altos, se leen de derecha a izquierda; la 2, de puntos bajos, de izquierda a derecha.">
      <g className="diagram__base">{range(COLUMNS).map((i) => <At key={i} x={i * STEP} y={0}><Chain /></At>)}</g>
      {tall(-7, 1)}
      <g className="diagram__even">
        {range(COLUMNS).map((i) => <At key={i} x={i * STEP} y={-47}><SingleCrochet /></At>)}
        <At x={-16} y={-49}><TurningChain count={1} /></At>
        <RowLabel x={-42} y={-55} n={2} to="right" />
      </g>
      {tall(-67, 3)}
    </svg>
  )
}

/** Dos vueltas de puntos altos: 12 y 24. Se avanza en sentido contrario a las agujas del reloj */
export function RoundDiagram() {
  const first = 16 // radio en el que se apoya la vuelta 1
  const second = first + 36 + 6
  const at = (angle: number, radius: number, child: ReactNode) => (
    <g key={angle} transform={`rotate(${angle}) translate(0 ${-radius})`}>{child}</g>
  )
  return (
    <svg className="diagram" viewBox="-118 -118 236 222" role="img" aria-label="Diagrama de dos vueltas en círculo, de 12 y 24 puntos altos. Empieza en el centro y avanza en sentido contrario a las agujas del reloj.">
      <circle className="diagram__base" r={11} />
      <g className="diagram__odd">
        {at(0, first, <TurningChain count={3} />)}
        {range(11).map((i) => at(-30 * (i + 1), first, <Post units={3} />))}
        {at(13, first + 34, <SlipStitch y={0} />)}
        <text className="diagram__number" x={0} y={5}>1</text>
      </g>
      <g className="diagram__even">
        {range(12).map((i) => at(-30 * i, second, (
          <>
            <g transform="rotate(14)">{i === 0 ? <TurningChain count={3} /> : <Post units={3} fan />}</g>
            <g transform="rotate(-14)"><Post units={3} fan /></g>
          </>
        )))}
        {at(14, second + 37, <SlipStitch y={0} />)}
        <text className="diagram__number" x={10} y={-102}>2</text>
      </g>
      {/* Sentido de lectura */}
      <path className="diagram__base" d="M-22 -108A110 110 0 0 0 -68 -86M-65 -95L-68 -86L-59 -85" />
    </svg>
  )
}
