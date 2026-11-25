import type { ReactNode } from 'react'
import type { SymbolName } from '../../data/stitches'
import './diagrams.css'

/* Todos los dibujos se apoyan en (0, 0) y crecen hacia arriba. Cada cadeneta de subida mide 12,
   así la altura de un punto coincide con la de sus cadenetas. */
const UNIT = 12

/** Cadeneta tumbada, centrada en (0, 0) */
export function Chain() {
  return <ellipse rx={10} ry={5} />
}

export function SlipStitch({ y = -5 }: { y?: number }) {
  return <ellipse cy={y} rx={5} ry={3.5} fill="currentColor" />
}

export function SingleCrochet({ y = -8 }: { y?: number }) {
  return <path d={`M-5.5 ${y - 5.5}L5.5 ${y + 5.5}M5.5 ${y - 5.5}L-5.5 ${y + 5.5}`} />
}

/** Rayitas del palo: una por hebra */
function Bars({ count, y }: { count: number; y: number }) {
  return Array.from({ length: count }, (_, i) => {
    const cy = y + (i - (count - 1) / 2) * 8
    return <path key={i} d={`M-5 ${cy + 2.5}L5 ${cy - 2.5}`} />
  })
}

/** Punto con palo. units: altura en cadenetas (2 medio, 3 alto, 4 doble, 5 triple). fan: rayitas más arriba, para que no se crucen con las de al lado */
export function Post({ units, fan = false }: { units: number; fan?: boolean }) {
  const h = units * UNIT
  return (
    <>
      <path d={`M0 0V${-h}M-6.5 ${-h}H6.5`} />
      <Bars count={units - 2} y={-h * (fan ? 0.72 : 0.5)} />
    </>
  )
}

/** Cadenetas para subir, en vertical */
export function TurningChain({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => <ellipse key={i} cy={-UNIT * (i + 0.5)} rx={4} ry={5.6} />)
}

/** Varios puntos que salen del mismo sitio */
function Fan({ angles, children }: { angles: number[]; children: ReactNode }) {
  return angles.map((a) => <g key={a} transform={`rotate(${a})`}>{children}</g>)
}

/** Puntos altos separados abajo y cerrados juntos arriba */
function Together({ feet }: { feet: number[] }) {
  const h = 40
  return (
    <>
      <path d={`M-9 ${-h}H9`} />
      {feet.map((x) => <path key={x} d={`M0 ${-h}L${x} 0M${x * 0.6 - 5} ${-h * 0.4 + 2.5}l10 -5`} />)}
    </>
  )
}

/** Palos curvos que empiezan y terminan en el mismo punto */
function Lens({ bulges, bars }: { bulges: number[]; bars: boolean }) {
  const h = 42
  return bulges.map((b) => (
    <path key={b} d={`M0 0C${b} ${-h * 0.3} ${b} ${-h * 0.7} 0 ${-h}${bars ? `M${b * 0.75 - 3.5} ${-h / 2 + 2}l7 -4` : ''}`} />
  ))
}

/** base: altura del recuadro (76 px) en la que se apoya el dibujo, para que quede centrado */
const glyphs: Record<SymbolName, { draw: ReactNode; base: number }> = {
  ch: { draw: <g transform="scale(1.7)"><Chain /></g>, base: 38 },
  slst: { draw: <g transform="scale(2)"><SlipStitch y={0} /></g>, base: 38 },
  sc: { draw: <g transform="scale(2)"><SingleCrochet y={0} /></g>, base: 38 },
  hdc: { draw: <Post units={2} />, base: 50 },
  dc: { draw: <Post units={3} />, base: 56 },
  tr: { draw: <Post units={4} />, base: 62 },
  dtr: { draw: <Post units={5} />, base: 68 },
  ring: { draw: <path d="M15 0A15 15 0 1 1 10 -11C18 -3 17 12 8 20" />, base: 36 },
  inc: { draw: <><path d="M-18 -30L0 0L18 -30" /><path d="M-18 -13L-4 -20M18 -13L4 -20" /></>, base: 53 },
  sc2tog: { draw: <path d="M-18 0L0 -32L18 0M-15 -19.5L-3 -12.5M15 -19.5L3 -12.5" />, base: 54 },
  dc2tog: { draw: <Together feet={[-15, 15]} />, base: 58 },
  dc3tog: { draw: <Together feet={[-24, 0, 24]} />, base: 58 },
  shell: { draw: <Fan angles={[-64, -32, 0, 32, 64]}><Post units={3} fan /></Fan>, base: 54 },
  cluster: { draw: <><Lens bulges={[-18, 0, 18]} bars /><path d="M-8 -42H8" /></>, base: 59 },
  puff: { draw: <><Lens bulges={[-18, 0, 18]} bars={false} /><path d="M-8 -42H8" /></>, base: 59 },
  popcorn: { draw: <><Lens bulges={[-30, -15, 0, 15, 30]} bars /><ellipse cy={-46.5} rx={8} ry={4.5} /></>, base: 63 },
  picot: {
    draw: (
      <>
        <SlipStitch y={0} />
        <ellipse cx={-11} cy={-13} rx={8} ry={4.5} transform="rotate(55 -11 -13)" />
        <ellipse cy={-25} rx={8} ry={4.5} />
        <ellipse cx={11} cy={-13} rx={8} ry={4.5} transform="rotate(-55 11 -13)" />
      </>
    ),
    base: 50,
  },
  post: {
    draw: [-1, 1].map((side) => (
      <path key={side} transform={`translate(${side * 10} 0) scale(${side} 1)`} d="M0 -44V-8C0 1 11 1 11 -6C11 -10 7 -12 4 -10M-6.5 -44H6.5M-5 -25.5L5 -30.5" />
    )),
    base: 60,
  },
  loop: {
    draw: (
      <>
        <g transform="translate(-13 0)"><SingleCrochet y={-17} /><path d="M-8 -2C-5 -8 5 -8 8 -2" /></g>
        <g transform="translate(13 0)"><SingleCrochet y={-17} /><path d="M-8 -7C-5 -1 5 -1 8 -7" /></g>
      </>
    ),
    base: 50,
  },
}

/** Símbolo suelto. Decorativo: el nombre va siempre al lado. */
export function StitchSymbol({ name }: { name: SymbolName }) {
  const { draw, base } = glyphs[name]
  return (
    <svg className="stitch-symbol" viewBox="0 0 76 76" aria-hidden="true">
      <g transform={`translate(38 ${base})`}>{draw}</g>
    </svg>
  )
}
