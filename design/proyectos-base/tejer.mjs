// Piezas de ganchillo dibujadas punto a punto en SVG. Las usa ilustraciones.mjs.
export const W = 1000
export const H = 1200
const { PI, sin, cos, atan2, hypot, round, max, min, sqrt, abs } = Math
const f = (n) => String(round(n * 10) / 10)
const deg = (a) => (a * 180) / PI
export const range = (n) => Array.from({ length: n }, (_, i) => i)

/** Aclara (k > 0) u oscurece (k < 0) un color */
export function shade(hex, k) {
  const to = k > 0 ? [255, 250, 240] : [40, 28, 22]
  return '#' + [1, 3, 5].map((i, j) => {
    const v = parseInt(hex.slice(i, i + 2), 16)
    return round(v + (to[j] - v) * abs(k)).toString(16).padStart(2, '0')
  }).join('')
}

/** Puntos de 1×1 centrados en (0, 0): v (bajo), post (alto) */
const glyph = {
  v: (c) => {
    const half = 'M0 .46C-.36 .34 -.62 -.1 -.5 -.44C-.28 -.62 .02 -.16 .03 .3Z'
    return `<path d="M0 .6C-.6 .4 -.72 -.3 -.5 -.56H.5C.72 -.3 .6 .4 0 .6Z" fill="${shade(c, -0.36)}"/>`
      + `<g fill="${c}"><path d="${half}"/><path d="${half}" transform="scale(-1 1)"/></g>`
      + `<path d="M-.38 -.3C-.34 -.02 -.2 .18 -.06 .28M.38 -.3C.34 -.02 .2 .18 .06 .28" fill="none" stroke="${shade(c, 0.32)}" stroke-width=".07" stroke-linecap="round"/>`
  },
  post: (c) => `<path d="M-.5 -.5H.5V-.36C.42 -.1 .4 .2 .44 .5H-.44C-.4 .2 -.42 -.1 -.5 -.36Z" fill="${shade(c, -0.34)}"/>`
    + `<path d="M-.36 -.38C-.3 -.06 -.3 .24 -.28 .5H.28C.3 .24 .3 -.06 .36 -.38Z" fill="${c}"/>`
    + `<path d="M-.36 .06C-.3 -.06 .2 -.18 .36 -.16C.42 -.08 .36 0 .3 .02C.1 .04 -.16 .12 -.28 .18C-.38 .16 -.4 .1 -.36 .06Z" fill="${shade(c, 0.12)}"/>`
    + `<path d="M-.52 -.4C-.5 -.52 -.1 -.56 0 -.48C.1 -.56 .5 -.52 .52 -.4C.4 -.3 .1 -.34 0 -.38C-.1 -.34 -.4 -.3 -.52 -.4Z" fill="${shade(c, 0.08)}"/>`,
}

export class Art {
  defs = new Map()
  body = []
  id = 0

  add(s) { this.body.push(s); return this }

  /** Todo lo que dibuje fn, con sombra proyectada y algo de irregularidad de hilo */
  group(fn, { shadow = 1, transform = '', rough = 5 } = {}) {
    const outer = this.body
    this.body = []
    fn(this)
    const inner = this.body.join('')
    this.body = outer
    const rid = `rough${rough}`
    this.defs.set(rid, `<filter id="${rid}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${rough}"/></filter>`)
    const sid = `shadow${shadow}`.replace('.', '_')
    this.defs.set(sid, `<filter id="${sid}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="${f(10 * shadow)}" stdDeviation="${f(11 * shadow)}" flood-color="#33261c" flood-opacity=".38"/></filter>`)
    return this.add(`<g transform="${transform}" filter="url(#${sid})"><g filter="url(#${rid})">${inner}</g></g>`)
  }

  stitch(kind, c, x, y, w, h, rot = 0) {
    const id = `${kind}${c.slice(1)}`
    if (!this.defs.has(id)) this.defs.set(id, `<g id="${id}">${glyph[kind](c)}</g>`)
    this.add(`<use href="#${id}" transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''} scale(${f(w)} ${f(h)})"/>`)
  }

  /** Círculo por vueltas. rounds: [{ n, h, c, kind }] de dentro afuera */
  disc(cx, cy, rounds, { hole = 5 } = {}) {
    const total = rounds.reduce((s, r) => s + r.h, hole)
    let outer = total
    // De fuera adentro: cada vuelta tapa la base de la siguiente
    for (const [i, r] of [...rounds.entries()].reverse()) {
      const mid = outer - r.h / 2
      const back = outer
      this.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(back - r.h * 0.12)}" fill="${shade(r.c, -0.38)}"/>`)
      for (const k of range(r.n)) {
        const a = (k / r.n) * 2 * PI + i * 0.35
        const w = (2 * PI * (mid + r.h * 0.2)) / r.n
        this.stitch(r.kind ?? 'v', r.c, cx + mid * sin(a), cy - mid * cos(a), w * 1.04, r.h * 1.1, deg(a))
      }
      outer -= r.h
    }
    this.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(hole)}" fill="${shade(rounds[0].c, -0.5)}"/>`)
    return this.light(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(total)}"`)
  }

  /** Luz suave sobre una forma: la etiqueta SVG sin cerrar */
  light(tag, k = 0.16) {
    const id = `light${k}`.replace('.', '_')
    this.defs.set(id, `<linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${k}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity="${k}"/></linearGradient>`)
    return this.add(`${tag} fill="url(#${id})"/>`)
  }

  /** Tela plana que rellena un polígono. rows(i) da el color de cada fila; kind: v, post, rib */
  fabric(points, rows, { kind = 'v', w = 26, h = 24, rot = 0, edge = true, edgeColor } = {}) {
    const color = typeof rows === 'string' ? () => rows : rows
    const a = (-rot * PI) / 180
    const local = points.map(([x, y]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)])
    const xs = local.map((p) => p[0])
    const ys = local.map((p) => p[1])
    const [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)]
    const d = `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`
    const clip = `clip${this.id++}`
    this.defs.set(clip, `<clipPath id="${clip}"><path d="${d}"/></clipPath>`)
    this.add(`<g clip-path="url(#${clip})"><path d="${d}" fill="${shade(color(0), -0.4)}"/><g transform="rotate(${rot})">`)
    const nr = Math.ceil((y1 - y0) / h) + 1
    const nc = Math.ceil((x1 - x0) / w) + 1
    for (const r of range(nr)) {
      const c = color(r)
      const y = y0 + (r + 0.5) * h
      if (kind === 'rib') {
        // Canalé: surcos a lo largo, uno por fila
        for (const k of range(nc)) {
          const x = x0 + (k + 0.5) * w
          this.add(`<path d="M${f(x - w * 0.62)} ${f(y + h * 0.16)}C${f(x - w * 0.3)} ${f(y - h * 0.62)} ${f(x + w * 0.4)} ${f(y - h * 0.5)} ${f(x + w * 0.6)} ${f(y - h * 0.05)}C${f(x + w * 0.4)} ${f(y + h * 0.5)} ${f(x - w * 0.3)} ${f(y + h * 0.46)} ${f(x - w * 0.62)} ${f(y + h * 0.16)}Z" fill="${c}" stroke="${shade(c, -0.22)}" stroke-width="1.6"/>`)
          this.add(`<path d="M${f(x - w * 0.3)} ${f(y - h * 0.12)}Q${f(x)} ${f(y - h * 0.32)} ${f(x + w * 0.35)} ${f(y - h * 0.16)}" fill="none" stroke="${shade(c, 0.3)}" stroke-width="2" stroke-linecap="round"/>`)
        }
        this.add(`<path d="M${f(x0)} ${f(y + h / 2)}H${f(x1)}" stroke="${shade(c, -0.42)}" stroke-width="${f(h * 0.2)}"/>`)
      } else {
        const off = kind === 'v' && r % 2 ? 0 : 0.5
        for (const k of range(nc + 1)) this.stitch(kind, c, x0 + (k + off) * w, y, w * 1.03, h * 1.12)
      }
    }
    this.add('</g></g>')
    this.light(`<path d="${d}"`)
    if (edge) this.beads(points, edgeColor ?? color(nr - 2), min(w, h) * 0.95)
    return this
  }

  /** Puntos a lo largo de un contorno */
  beads(points, c, size = 22, closed = true) {
    const pts = closed ? [...points, points[0]] : points
    const lens = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
    const total = lens.reduce((a, b) => a + b, 0)
    const n = round(total / (size * 0.86))
    let i = 0
    let done = 0
    for (const k of range(closed ? n : n + 1)) {
      const t = min((k / n) * total, total - 0.01)
      while (t > done + lens[i]) done += lens[i++]
      const u = (t - done) / lens[i]
      const [a, b] = [pts[i], pts[i + 1]]
      const ang = deg(atan2(b[1] - a[1], b[0] - a[0]))
      this.add(`<g transform="translate(${f(a[0] + (b[0] - a[0]) * u)} ${f(a[1] + (b[1] - a[1]) * u)}) rotate(${f(ang - 18)})"><ellipse rx="${f(size * 0.6)}" ry="${f(size * 0.4)}" fill="${c}" stroke="${shade(c, -0.34)}" stroke-width="${f(size * 0.08)}"/><path d="M${f(-size * 0.3)} ${f(-size * 0.1)}Q0 ${f(-size * 0.28)} ${f(size * 0.32)} ${f(-size * 0.1)}" fill="none" stroke="${shade(c, 0.35)}" stroke-width="${f(size * 0.09)}" stroke-linecap="round"/></g>`)
    }
    return this
  }

  /** Cordón de cadenetas por una curva de puntos */
  cord(points, c, size = 18) { return this.beads(smooth(points, 24, false), c, size, false) }

  /**
   * Pieza redonda con volumen. rows: [{ y, r, c }] de arriba abajo; tilt: cuánto se ve desde arriba.
   * open: pieza hueca por arriba, con la pared de dentro a la vista. front: hueca, solo la pared de delante.
   */
  revolve(cx, rows, { tilt = 0.16, sw = 26, kind = 'v', rib = false, open = false, front = false } = {}) {
    // Primero el fondo de todas las vueltas, para que ninguna tape los puntos de la anterior
    const [first, last] = [rows[0], rows[rows.length - 1]]
    if (open || front) {
      const gap = (last.y - first.y) / (rows.length - 1)
      for (const row of front ? [] : rows) {
        const n = max(6, round((2 * PI * row.r) / sw))
        for (const a of range(n).map((k) => (k / n) * 2 * PI).filter((a) => cos(a) < 0.05)) this.stitch(kind, shade(row.c, -0.42), cx + row.r * sin(a), row.y + row.r * tilt * cos(a), max(sw * 1.1 * abs(cos(a)), 6), max(gap, 12) * 1.3)
      }
      const [a, b] = [first.r * 0.98, last.r * 0.98]
      this.add(`<path d="M${f(cx - a)} ${f(first.y)}A${f(a)} ${f(a * tilt)} 0 0 0 ${f(cx + a)} ${f(first.y)}L${f(cx + b)} ${f(last.y)}A${f(b)} ${f(b * tilt)} 0 0 1 ${f(cx - b)} ${f(last.y)}Z" fill="${shade(first.c, -0.42)}"/>`)
    } else {
      for (const row of rows) this.add(`<ellipse cx="${f(cx)}" cy="${f(row.y)}" rx="${f(row.r * 0.985)}" ry="${f(max(row.r * tilt, 14))}" fill="${shade(row.c, -0.42)}"/>`)
    }
    rows.forEach((row, i) => {
      const prev = rows[max(i - 1, 0)]
      const next = rows[min(i + 1, rows.length - 1)]
      const slope = (next.r - prev.r) / max(hypot(next.r - prev.r, next.y - prev.y), 1)
      const h = (next.y - prev.y) / (i === 0 || i === rows.length - 1 ? 1 : 2)
      const n = max(6, round((2 * PI * row.r) / sw))
      const list = range(n).map((k) => ((k + (rib ? 0 : (i % 2) / 2)) / n) * 2 * PI).map((a) => ({ a, z: cos(a) })).filter((s) => s.z > -0.05).sort((p, q) => p.z - q.z)
      for (const { a, z } of list) {
        const x = row.r * sin(a)
        // Luz desde arriba a la izquierda
        const l = -0.42 * sin(a) * sqrt(1 - slope * slope) + 0.5 * slope + 0.55 * z
        const groove = rib && round(((a + 2 * PI) / (2 * PI)) * n) % 2 ? -0.2 : 0
        const k = round((l - 0.45 + groove) * 5) / 10
        const c = shade(row.c, max(-0.5, min(0.3, k)))
        this.stitch(kind, c, cx + x, row.y + row.r * tilt * z, max(sw * 1.06 * max(z, 0.2), 4), max(abs(h), 12) * 1.25, sin(a) * -slope * 24 + sin(a) * -tilt * 30 * (1 - abs(slope)))
      }
    })
    return this
  }
}

/** Esfera o elipsoide para revolve. c: color o función de la fila */
export function ball(cy, rx, ry, n, c, from = 0, to = 1) {
  return range(n).map((i) => {
    const t = from + ((i + 0.5) / n) * (to - from)
    return { y: cy - ry * cos(t * PI), r: rx * sin(t * PI), c: typeof c === 'string' ? c : c(i) }
  })
}
/** Tubo: perfil lineal entre dos radios */
export const tube = (y0, y1, r0, r1, n, c) => range(n).map((i) => {
  const t = i / (n - 1)
  return { y: y0 + (y1 - y0) * t, r: r0 + (r1 - r0) * t, c: typeof c === 'string' ? c : c(i) }
})

export function rect(cx, cy, w, h, r = 18) {
  const out = []
  for (const [sx, sy, a0] of [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]]) {
    for (const k of range(5)) {
      const a = a0 + (k / 4) * (PI / 2)
      out.push([cx + sx * (w / 2 - r) + r * cos(a), cy + sy * (h / 2 - r) + r * sin(a)])
    }
  }
  return out
}
export const turn = (points, cx, cy, angle) => {
  const a = (angle * PI) / 180
  return points.map(([x, y]) => [cx + (x - cx) * cos(a) - (y - cy) * sin(a), cy + (x - cx) * sin(a) + (y - cy) * cos(a)])
}

/** Curva suave (Catmull-Rom) que pasa por los puntos */
export function smooth(points, steps = 14, closed = true) {
  const n = points.length
  const at = (i) => (closed ? points[(i + n) % n] : points[max(0, min(n - 1, i))])
  const out = []
  for (const i of range(closed ? n : n - 1)) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (const k of range(steps)) {
      const t = k / steps
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))
    }
  }
  if (!closed) out.push(points[n - 1])
  return out
}

/** Granny square centrado. colors: uno por vuelta, de dentro afuera */
export function granny(art, cx, cy, u, colors) {
  const n = colors.length
  const side = (n + 0.15) * u
  const cluster = (x, y, rot, c) => {
    for (const s of [-1, 1, 0]) {
      const a = ((rot + s * 9) * PI) / 180
      const ox = s * u * 0.54
      const r = (rot * PI) / 180
      art.stitch('post', c, x + ox * cos(r), y + ox * sin(r), u * 0.6, u * 1.06, deg(a))
    }
  }
  for (const [i, c] of [...colors.entries()].reverse()) {
    const dist = (i + 0.62) * u
    const groups = i + 1 // como en el patrón: la vuelta n tiene n grupos por lado
    for (const q of range(4)) {
      const r = (q * PI) / 2
      for (const g of range(groups)) {
        const along = groups === 1 ? 0 : (g / (groups - 1) - 0.5) * 2 * (i * u * 0.98)
        const end = groups === 1 ? 0 : g === 0 ? -1 : g === groups - 1 ? 1 : 0
        const x = along * cos(r) + dist * sin(r)
        const y = along * sin(r) - dist * cos(r)
        cluster(cx + x, cy + y, q * 90 + end * 5, c)
      }
    }
  }
  art.add(`<circle cx="${cx}" cy="${cy}" r="${f(u * 0.16)}" fill="${shade(colors[0], -0.5)}"/>`)
  art.light(`<path d="M${rect(cx, cy, side * 2, side * 2, u * 0.4).map((p) => p.map(f).join(' ')).join('L')}Z"`, 0.1)
}

/** Flor de cinco pétalos */
export function flower(art, cx, cy, R, petal, center, rot = 0) {
  for (const k of range(5)) {
    art.add(`<g transform="translate(${f(cx)} ${f(cy)}) rotate(${k * 72 + rot})">`)
    const tip = smooth([[-0.1, -0.2], [-0.36, -0.46], [-0.42, -0.74], [-0.22, -0.95], [0, -1], [0.22, -0.95], [0.42, -0.74], [0.36, -0.46], [0.1, -0.2]].map(([x, y]) => [x * R, y * R]), 8, false)
    art.add(`<path d="M${tip.map((p) => p.map(f).join(' ')).join('L')}Z" fill="${shade(petal, -0.3)}"/>`)
    // Los cinco puntos del pétalo se abren desde el mismo sitio
    for (const s of [-2, 2, -1, 1, 0]) {
      const a = s * 0.3
      const len = [0.74, 0.72, 0.6][abs(s)] * R
      art.stitch('post', shade(petal, abs(s) === 1 ? -0.05 : 0.03), (len / 2) * sin(a) * 1.1, -R * 0.2 - (len / 2) * cos(a), R * 0.2, len, deg(a))
    }
    art.beads(tip, shade(petal, 0.06), R * 0.1, false)
    art.add('</g>')
  }
  art.disc(cx, cy, [{ n: 10, h: R * 0.3, c: center }], { hole: R * 0.06 })
}

/** Tira tejida que sigue una curva, como una bufanda colocada */
export function strip(art, points, width, c, { cols = 9, h = 34, kind = 'post' } = {}) {
  const pts = smooth(points, 60, false)
  const color = typeof c === 'string' ? () => c : c
  let last = null
  let i = 0
  for (const [k, p] of pts.entries()) {
    if (last && hypot(p[0] - last[0], p[1] - last[1]) < h) continue
    const q = pts[min(k + 4, pts.length - 1)]
    const o = pts[max(k - 4, 0)]
    const ang = atan2(q[1] - o[1], q[0] - o[0])
    const [nx, ny] = [-sin(ang), cos(ang)]
    const col = color(i++)
    art.add(`<path d="M${f(p[0] - (nx * width) / 2)} ${f(p[1] - (ny * width) / 2)}L${f(p[0] + (nx * width) / 2)} ${f(p[1] + (ny * width) / 2)}" stroke="${shade(col, -0.4)}" stroke-width="${f(h * 1.3)}"/>`)
    for (const j of range(cols)) {
      const t = (j + 0.5) / cols - 0.5
      art.stitch(kind, shade(col, 0.1 - abs(t) * 0.5), p[0] + nx * t * width, p[1] + ny * t * width, (width / cols) * 1.06, h * 1.16, deg(ang) + 90)
    }
    last = p
  }
}

/** Ovillo de atrezo */
export function yarn(art, cx, cy, r, c) {
  const clip = `clip${art.id++}`
  art.defs.set(clip, `<clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`)
  art.group((a) => {
    a.add(`<g clip-path="url(#${clip})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${shade(c, -0.25)}"/>`)
    for (const [rot, from, to] of [[-35, -1.1, 1.1], [40, -0.15, 1.1], [100, 0.25, 1.1]]) {
      a.add(`<g transform="rotate(${rot} ${cx} ${cy})">`)
      const n = round(((to - from) * r) / (r * 0.115))
      for (const k of range(n)) {
        const y = cy + (from + (k / n) * (to - from)) * r
        const path = `M${f(cx - r * 1.1)} ${f(y + r * 0.2)}Q${f(cx)} ${f(y - r * 0.22)} ${f(cx + r * 1.1)} ${f(y + r * 0.2)}`
        a.add(`<path d="${path}" fill="none" stroke="${shade(c, -0.36)}" stroke-width="${f(r * 0.13)}"/><path d="${path}" fill="none" stroke="${c}" stroke-width="${f(r * 0.095)}"/><path d="${path}" transform="translate(0 ${f(-r * 0.018)})" fill="none" stroke="${shade(c, 0.28)}" stroke-width="${f(r * 0.025)}"/>`)
      }
      a.add('</g>')
    }
    a.add('</g>')
    a.light(`<circle cx="${cx}" cy="${cy}" r="${r}"`, 0.34)
  }, { rough: 3 })
}

/** Aguja de ganchillo de atrezo, con la punta en (x, y) */
export function hook(art, x, y, rot, metal = '#d9b98c', grip = '#354e41', len = 520) {
  art.add(`<g transform="translate(${x} ${y}) rotate(${rot})"><g filter="url(#hookshadow)"><path d="M-7 26C-16 8 -8 -8 5 -8C14 -8 16 4 8 8C2 11 4 22 9 30V${len}H-9V40C-9 34 -5 32 -7 26Z" fill="${metal}"/><path d="M-5 34V${len * 0.55}" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><rect x="-17" y="${len * 0.55}" width="34" height="${len * 0.45}" rx="17" fill="${grip}"/><path d="M-7 ${len * 0.6}V${len * 0.94}" stroke="#fff" stroke-opacity=".25" stroke-width="6" stroke-linecap="round"/></g></g>`)
  art.defs.set('hookshadow', '<filter id="hookshadow" x="-200%" y="-10%" width="500%" height="130%"><feDropShadow dx="5" dy="9" stdDeviation="6" flood-color="#33261c" flood-opacity=".35"/></filter>')
}
export function leaf(art, cx, cy, len, rot, c) {
  const pts = smooth([[0, -0.5], [0.16, -0.28], [0.23, 0], [0.16, 0.28], [0, 0.5], [-0.16, 0.28], [-0.23, 0], [-0.16, -0.28]].map(([x, y]) => [cx + x * len, cy + y * len]))
  art.add(`<g transform="rotate(${rot} ${cx} ${cy})">`)
  art.add(`<path d="M${pts.map((p) => p.map(f).join(' ')).join('L')}Z" fill="${shade(c, -0.4)}"/>`)
  const n = 12
  for (const s of [-1, 1]) {
    for (const k of range(n)) {
      const t = (k + 0.5) / n
      const wide = 0.235 * len * sin(t * PI) ** 0.7
      art.stitch('post', c, cx + (s * wide) / 2, cy + (t - 0.5) * len * 0.96 - wide * 0.12, (len / n) * 1.15, wide * 1.05, s * 72)
    }
  }
  art.cord([[cx, cy - len * 0.46], [cx, cy + len * 0.46]], shade(c, 0.12), len * 0.04)
  art.beads(pts, c, len * 0.05)
  art.add('</g>')
}

export function svg(art, bg, { table } = {}) {
  const base = `<rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#bg)"/>`
    + (table ? `<path d="M0 ${table}H${W}V${H}H0Z" fill="${shade(bg, -0.1)}"/><path d="M0 ${table}H${W}" stroke="${shade(bg, -0.22)}" stroke-width="3"/>` : '')
    + `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".07"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="bg" cx=".35" cy=".25" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#4a3a28" stop-opacity=".08"/></radialGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>${[...art.defs.values()].join('')}</defs>${base}${art.body.join('')}</svg>`
}
