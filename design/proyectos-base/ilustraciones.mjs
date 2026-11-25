// Ilustraciones de los proyectos básicos. `node design/proyectos-base/generar.mjs` las convierte a public/proyectos/*.webp.
// Lienzo de 1000×1200; las cuadrículas recortan al cuadrado central (y de 100 a 1100).
import { Art, svg, shade, range, ball, tube, rect, turn, smooth, granny, flower, strip, leaf, yarn, hook } from './tejer.mjs'

const c = {
  crema: '#efe6d3', bosque: '#4b6b59', salvia: '#8fab8c', oliva: '#b9cbaa', topo: '#8d8478', piedra: '#cfc8bb',
  teja: '#c2744f', mostaza: '#dba84e', rosa: '#dfa3a0', rojo: '#b9493f', azul: '#7f9fb3', marino: '#48627a', malva: '#a58bac', cacao: '#6b5242', blanco: '#f8f4ea',
}
const draw = (bg, fn, options) => () => { const art = new Art(); fn(art); return svg(art, bg, options) }
const face = (art, cx, cy, s = 1) => art.add(`<g fill="none" stroke="#2c2420" stroke-linecap="round"><path d="M${cx - 62 * s} ${cy}v${18 * s}M${cx + 62 * s} ${cy}v${18 * s}" stroke-width="${20 * s}"/><path d="M${cx - 22 * s} ${cy + 34 * s}Q${cx} ${cy + 56 * s} ${cx + 22 * s} ${cy + 34 * s}" stroke-width="${7 * s}"/></g><g fill="#e08f86" opacity=".55"><ellipse cx="${cx - 102 * s}" cy="${cy + 44 * s}" rx="${24 * s}" ry="${15 * s}"/><ellipse cx="${cx + 102 * s}" cy="${cy + 44 * s}" rx="${24 * s}" ry="${15 * s}"/></g>`)
const dcDisc = (art, cx, cy, u, colors, edge) => art.disc(cx, cy, [...colors.map((col, i) => ({ n: 12 * (i + 1), h: u, c: col, kind: 'post' })), ...(edge ? [{ n: 12 * colors.length, h: u * 0.42, c: edge }] : [])], { hole: u * 0.2 })
const tassel = (art, x, y, len, col, w = 60) => {
  for (const k of range(15)) {
    const d = (k - 7) / 7
    art.add(`<path d="M${x + d * w * 0.16} ${y}C${x + d * w * 0.5} ${y + len * 0.3} ${x + d * w * 0.5} ${y + len * 0.7} ${x + d * w * 0.62} ${y + len}" fill="none" stroke="${shade(col, k % 2 ? -0.18 : 0.05)}" stroke-width="9" stroke-linecap="round"/>`)
  }
  art.add(`<rect x="${x - w * 0.3}" y="${y + len * 0.13}" width="${w * 0.6}" height="${len * 0.1}" rx="6" fill="${shade(col, -0.3)}"/>`)
}

export const illustrations = {
  'granny-square': draw('#dfe5d6', (a) => {
    a.group(() => granny(a, 500, 590, 82, [c.mostaza, c.rosa, c.crema, c.bosque]))
    hook(a, 822, 560, 24, '#c9ccd0', c.teja, 520)
  }),
  'posavasos-redondo': draw('#e6dccb', (a) => {
    a.group(() => dcDisc(a, 660, 830, 72, [c.crema, c.crema, c.crema], c.azul))
    a.group(() => dcDisc(a, 420, 480, 88, [c.azul, c.azul, c.azul], c.crema))
  }),
  bufanda: draw('#e3d9cf', (a) => {
    const stripes = c.teja
    const fringe = (x, y, rot) => a.add(`<g transform="translate(${x} ${y}) rotate(${rot})">` + range(9).map((k) => `<path d="M${-128 + k * 32} -20q${k % 2 ? 9 : -7} 50 ${k % 3 ? -4 : 6} 112" fill="none" stroke="${shade(c.teja, k % 2 ? -0.16 : 0.06)}" stroke-width="13" stroke-linecap="round"/>`).join('') + '</g>')
    a.group(() => { fringe(345, 190, 186); fringe(640, 1010, -8); strip(a, [[345, 190], [385, 400], [480, 600], [585, 800], [640, 1010]], 290, stripes, { h: 42, cols: 12 }) }, { shadow: 1.5 })
  }),
  coletero: draw('#ece0dc', (a) => {
    const scrunchie = (cx, cy, R, col) => a.group(() => {
      // Volante: dos capas onduladas alrededor del aro
      for (const [ring, n, amp, k] of [[1, 17, 20, -0.12], [0.8, 15, 16, 0.04]]) {
        for (const i of range(n * 8)) {
          const t = (i / (n * 8)) * 2 * Math.PI
          const wave = Math.sin(t * n)
          const r = R * ring + wave * amp
          const col2 = shade(col, k + (Math.round(Math.cos(t * n) * 3) / 3) * 0.16)
          a.stitch('post', col2, cx + (r - R * 0.17) * Math.sin(t), cy - (r - R * 0.17) * Math.cos(t), R * 0.085, R * 0.36, (t * 180) / Math.PI + wave * 9)
          a.stitch('v', shade(col, k + 0.12), cx + r * Math.sin(t), cy - r * Math.cos(t), R * 0.085, R * 0.08, (t * 180) / Math.PI)
        }
      }
      a.disc(cx, cy, [{ n: 40, h: 26, c: shade(col, -0.16) }], { hole: R * 0.44 })
    })
    const pierce = (cx, cy, r, bg) => a.add(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="12"/>`)
    scrunchie(650, 810, 205, c.salvia); pierce(650, 810, 84, '#dfd3ce')
    scrunchie(390, 470, 245, c.malva); pierce(390, 470, 102, '#e8dcd8')
  }),
  pelota: draw('#dbe3e4', (a) => {
    const stripes = (i) => [c.mostaza, c.mostaza, c.crema, c.azul, c.azul, c.crema, c.teja, c.teja][Math.floor(i / 2) % 8]
    a.group(() => a.revolve(500, ball(600, 310, 310, 20, stripes), { sw: 44, tilt: 0.2 }), { shadow: 2 })
  }, { table: 800 }),
  flor: draw('#d8e0cf', (a) => {
    a.group(() => leaf(a, 735, 800, 300, 128, c.bosque))
    a.group(() => flower(a, 470, 520, 305, c.rosa, c.mostaza, 8))
    a.group(() => flower(a, 720, 900, 150, c.crema, c.teja, 30))
  }),
  'posavasos-cuadrado': draw('#e2ddd3', (a) => {
    const square = (cx, cy, rot, col, edge) => a.group(() => a.fabric(turn(rect(cx, cy, 480, 480, 22), cx, cy, rot), col, { rot, w: 30, h: 27, edgeColor: edge }))
    square(570, 730, 14, c.oliva, c.bosque)
    square(440, 520, -9, c.crema, c.teja)
  }),
  cesta: draw('#e9dfd0', (a) => {
    a.group(() => {
      a.revolve(500, tube(545, 600, 318, 312, 2, shade(c.topo, -0.2)), { sw: 62, tilt: 0.24, open: true })
      yarn(a, 395, 500, 118, c.rosa); yarn(a, 600, 490, 130, c.azul); yarn(a, 500, 545, 98, c.mostaza)
      a.revolve(500, tube(545, 885, 318, 268, 8, (i) => (i < 2 ? c.crema : c.topo)), { sw: 62, tilt: 0.24, front: true })
    }, { shadow: 1.8 })
    a.group(() => {
      a.cord([[196, 600], [128, 570], [120, 660], [196, 700]], c.crema, 42)
      a.cord([[804, 600], [872, 570], [880, 660], [804, 700]], c.crema, 42)
    })
  }, { table: 690 }),
  corazon: draw('#ecdcd6', (a) => {
    const heart = (cx, cy, s, col) => a.group(() => {
      const pts = range(80).map((i) => { const t = (i / 80) * 2 * Math.PI; return [cx + s * 16 * Math.sin(t) ** 3, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] })
      a.add(`<path d="M${pts.map((p) => p.map(Math.round).join(' ')).join('L')}Z" fill="${shade(col, -0.36)}"/>`)
      const n = 26
      for (const i of range(n)) {
        const p = pts[Math.round(((i + 0.5) / n) * 80) % 80]
        const o = [cx, cy - s * 2.4]
        const len = Math.hypot(p[0] - o[0], p[1] - o[1])
        for (const part of [0.3, 0.74]) a.stitch('post', part < 0.5 ? shade(col, -0.06) : col, o[0] + (p[0] - o[0]) * part, o[1] + (p[1] - o[1]) * part, s * (part < 0.5 ? 1.5 : 3), len * 0.56, (Math.atan2(p[0] - o[0], o[1] - p[1]) * 180) / Math.PI)
      }
      a.beads(pts, shade(col, 0.06), s * 1.6)
      a.light(`<path d="M${pts.map((p) => p.map(Math.round).join(' ')).join('L')}Z"`)
    })
    heart(650, 860, 11.5, c.crema)
    heart(440, 530, 19, c.rojo)
  }),
  gorro: draw('#dde2e3', (a) => {
    a.group(() => {
      a.revolve(500, [...ball(760, 305, 390, 24, c.marino, 0.04, 0.46)], { sw: 46, tilt: 0.1, rib: true })
    }, { shadow: 1.6 })
    a.group(() => a.revolve(500, tube(712, 890, 322, 318, 8, shade(c.marino, 0.12)), { sw: 46, tilt: 0.1, rib: true, front: true }))
    a.group(() => {
      for (const k of range(420)) {
        const ang = k * 2.39996
        const r = Math.sqrt(k / 420) * 112
        a.add(`<path d="M${500 + r * 0.75 * Math.cos(ang)} ${330 + r * 0.75 * Math.sin(ang)}l${24 * Math.cos(ang)} ${24 * Math.sin(ang) + 5}" stroke="${shade(c.crema, [0.3, 0, -0.12, -0.22][k % 4] - (Math.sin(ang) > 0.3 ? 0.1 : 0))}" stroke-width="9" stroke-linecap="round"/>`)
      }
    })
  }, { table: 840 }),
  marcapaginas: draw('#e4dccf', (a) => {
    a.add('<g transform="rotate(-7 500 600)"><rect x="190" y="215" width="620" height="770" rx="10" fill="#33261c" opacity=".2" transform="translate(8 16)"/><rect x="190" y="215" width="620" height="770" rx="8" fill="#fbf7ee"/><path d="M500 215V985" stroke="#d9cfbf" stroke-width="10"/>' + range(17).map((i) => `<path d="M235 ${280 + i * 40}H${i % 5 === 4 ? 380 : 460}M540 ${280 + i * 40}H${i % 6 === 5 ? 660 : 765}" stroke="#d8d0c2" stroke-width="7" stroke-linecap="round"/>`).join('') + '</g>')
    a.group(() => a.fabric(turn(rect(545, 545, 165, 600, 12), 545, 545, 5), (i) => (i % 8 < 4 ? c.bosque : c.salvia), { rot: 5, w: 18, h: 17 }))
    a.group(() => tassel(a, 518, 846, 210, c.mostaza, 110))
  }),
  discos: draw('#d9e2e0', (a) => {
    const spots = [[300, 380, c.crema, c.rosa], [690, 360, c.rosa, c.crema], [320, 800, c.crema, c.salvia], [715, 780, c.salvia, c.crema], [505, 590, c.crema, c.azul]]
    for (const [x, y, col, edge] of spots) a.group(() => dcDisc(a, x, y, 66, [col, col], edge))
  }),
  seta: draw('#d5decd', (a) => {
    a.group(() => a.revolve(500, tube(640, 925, 118, 150, 10, c.crema), { sw: 36, tilt: 0.12 }), { shadow: 1.8 })
    a.group(() => {
      a.revolve(500, ball(650, 320, 350, 22, c.rojo, 0, 0.55), { sw: 42, tilt: 0.14 })
      for (const [x, y, r] of [[500, 400, 42], [350, 520, 46], [610, 530, 52], [470, 600, 34], [720, 610, 34], [265, 640, 28], [660, 410, 26]]) a.disc(x, y, [{ n: 8, h: r, c: c.blanco }], { hole: 3 })
    }, { shadow: 0.8 })
  }, { table: 800 }),
  diadema: draw('#e8ddd8', (a) => {
    a.group(() => {
      a.revolve(500, tube(430, 580, 330, 330, 6, c.rosa), { sw: 34, tilt: 0.4, open: true })
    }, { shadow: 1.6 })
    const bow = smooth([[210, 650], [290, 590], [400, 620], [478, 680], [522, 680], [600, 620], [710, 590], [790, 650], [805, 740], [780, 840], [700, 890], [600, 850], [522, 775], [478, 775], [400, 850], [300, 890], [220, 840], [195, 740]])
    a.group(() => a.fabric(bow, shade(c.rosa, 0.08), { kind: 'rib', w: 26, h: 25 }), { shadow: 1 })
    a.group(() => a.fabric(rect(500, 728, 100, 180, 32), shade(c.rosa, -0.1), { w: 22, h: 20, edgeColor: c.rosa }), { shadow: 0.7 })
  }),
  'manta-granny': draw('#e0d8cb', (a) => {
    a.group(() => granny(a, 500, 600, 46, [c.mostaza, c.crema, c.salvia, c.bosque, c.crema, c.rosa, c.teja, c.crema, c.salvia]), { shadow: 1.4 })
  }),
  estrella: draw('#4d6357', (a) => {
    const star = (cx, cy, R, col, rot) => a.group(() => {
      const pts = range(10).map((i) => { const t = ((i * 36 + rot) * Math.PI) / 180; const r = i % 2 ? R * 0.47 : R; return [cx + r * Math.sin(t), cy - r * Math.cos(t)] })
      const dense = pts.flatMap((p, i) => range(8).map((k) => [p[0] + ((pts[(i + 1) % 10][0] - p[0]) * k) / 8, p[1] + ((pts[(i + 1) % 10][1] - p[1]) * k) / 8]))
      a.add(`<path d="M${dense.map((p) => p.map(Math.round).join(' ')).join('L')}Z" fill="${shade(col, -0.36)}"/>`)
      for (const q of range(5)) for (const k of range(6)) {
        const ang = ((q * 72 + rot) * Math.PI) / 180
        const r = R * (0.4 + k * 0.093)
        const w = R * 0.52 * (1 - (k + 0.4) / 6.6)
        for (const s of [-1, 1]) a.stitch('post', k % 2 ? col : shade(col, -0.05), cx + r * Math.sin(ang) + (s * w * Math.cos(ang)) / 2, cy - r * Math.cos(ang) + (s * w * Math.sin(ang)) / 2, R * 0.12, w, q * 72 + rot + s * 84)
      }
      a.beads(dense, shade(col, 0.08), R * 0.085)
      a.disc(cx, cy, [{ n: 10, h: R * 0.3, c: shade(col, 0.04) }], { hole: R * 0.07 })
    })
    star(700, 855, 190, c.crema, 18); star(425, 525, 320, c.mostaza, -8); star(760, 290, 120, c.rojo, 12)
  }),
  agarrador: draw('#dfe1db', (a) => {
    a.group(() => a.cord([[705, 345], [770, 235], [850, 250], [835, 330], [735, 372]], c.marino, 26))
    a.group(() => a.fabric(turn(rect(480, 620, 560, 560, 24), 480, 620, 4), (i) => (i % 6 < 3 ? c.azul : c.crema), { rot: 4, w: 32, h: 29, edgeColor: c.marino }), { shadow: 1.5 })
  }),
  pulpo: draw('#e5dad5', (a) => {
    a.group(() => {
      // Tentáculos rizados: los de fuera salen hacia los lados
      for (const [k, dx] of [-260, 260, -186, 186, -112, 112, -38, 38].entries()) {
        const len = 265 - Math.abs(dx) * 0.42
        const col = shade(c.salvia, k < 2 ? -0.16 : k < 4 ? -0.06 : 0.06)
        for (const i of range(49)) {
          const t = i / 48
          const x = 500 + dx * (0.78 + t * 0.62) + 24 * Math.sin(t * 17 + k)
          a.stitch('v', i % 2 ? col : shade(col, 0.08), x, 770 + t * len + Math.abs(dx) * 0.12 * t, 62 - i * 0.5, 26, 26 * Math.cos(t * 17 + k))
        }
      }
    }, { shadow: 1.2 })
    a.group(() => { a.revolve(500, ball(550, 270, 278, 19, c.salvia, 0, 0.84), { sw: 42, tilt: 0.14 }); face(a, 500, 600, 1.15) }, { shadow: 0.9 })
  }, { table: 800 }),
  cuello: draw('#e4dfd6', (a) => {
    a.group(() => {
      a.revolve(500, tube(440, 800, 312, 330, 9, (i) => (i % 2 ? c.mostaza : shade(c.mostaza, 0.14))), { sw: 40, tilt: 0.34, kind: 'post', open: true })
    }, { shadow: 1.8 })
  }),
  guirnalda: draw('#e9e2d5', (a) => {
    const flag = (x, y, rot, col) => a.group(() => a.fabric(turn([[x - 112, y], [x + 112, y], [x, y + 235]], x, y, rot), col, { rot, w: 21, h: 19 }))
    for (const [row, cols] of [[255, [c.teja, c.crema, c.salvia, c.mostaza]], [650, [c.azul, c.rosa, c.bosque, c.crema]]]) {
      const ys = [0, 62, 62, 0]
      cols.forEach((col, i) => flag(128 + i * 248, row + ys[i] + 8, [13, 4, -4, -13][i], col))
      a.group(() => a.cord([[-30, row - 70], [128, row], [376, row + 64], [624, row + 64], [872, row], [1030, row - 70]], c.cacao, 18))
    }
  }),
  'bolsito-movil': draw('#dde0d4', (a) => {
    a.group(() => a.cord([[335, 480], [250, 230], [470, 130], [760, 150], [840, 420], [665, 500]], c.bosque, 24))
    a.group(() => a.fabric(rect(500, 740, 355, 560, 34), (i) => (i > 11 && i < 15 ? c.crema : c.bosque), { w: 27, h: 25 }), { shadow: 1.4 })
    a.group(() => { a.cord([[480, 480], [470, 575], [530, 575], [520, 480]], c.crema, 18); a.add('<circle cx="500" cy="575" r="32" fill="#a8744b"/><circle cx="500" cy="575" r="24" fill="none" stroke="#8a5a36" stroke-width="4"/><circle cx="492" cy="575" r="4" fill="#4d2f1b"/><circle cx="508" cy="575" r="4" fill="#4d2f1b"/>') })
  }),
  pano: draw('#d9dfe0', (a) => {
    a.group(() => a.fabric(rect(500, 620, 570, 730, 16), (i) => (i > 29 && i < 35 ? c.teja : i > 35 && i < 38 ? c.teja : c.crema), { w: 25, h: 18, edgeColor: c.teja }), { shadow: 1.2 })
    a.group(() => a.cord([[240, 270], [190, 190], [270, 175], [275, 265]], c.teja, 18))
  }),
  cactus: draw('#eaded2', (a) => {
    a.group(() => a.revolve(500, [...ball(560, 178, 290, 20, c.bosque, 0.03, 0.55), ...tube(615, 720, 177, 168, 5, c.bosque)], { sw: 40, tilt: 0.12, rib: true }), { shadow: 1 })
    a.group(() => {
      a.revolve(500, tube(760, 965, 198, 150, 8, c.teja), { sw: 36, tilt: 0.14 })
      a.revolve(500, tube(712, 765, 226, 222, 3, shade(c.teja, 0.12)), { sw: 36, tilt: 0.14, front: true })
    }, { shadow: 1.8 })
    a.add('<g stroke="#f1ead9" stroke-width="5" stroke-linecap="round">' + [[430, 430], [560, 400], [500, 520], [400, 560], [600, 560], [455, 640], [555, 650]].map(([x, y]) => `<path d="M${x} ${y}l0 -16M${x} ${y}l-13 9M${x} ${y}l13 9"/>`).join('') + '</g>')
    a.group(() => flower(a, 545, 290, 88, c.rosa, c.mostaza, 14))
  }, { table: 840 }),
  mitones: draw('#e1dcd8', (a) => {
    const mitt = (cx, cy, rot, flip) => {
      const pts = turn(smooth([[cx - 128, cy + 290], [cx - 132, cy], [cx - 122, cy - 280], [cx, cy - 292], [cx + 122, cy - 280], [cx + 132, cy], [cx + 128, cy + 290], [cx, cy + 298]]), cx, cy, rot)
      a.group(() => {
        a.fabric(pts, (i) => c.malva, { kind: 'rib', rot: rot + 90, w: 26, h: 29 })
        const [hx, hy] = turn([[cx + flip * 104, cy - 120]], cx, cy, rot)[0]
        a.add(`<ellipse cx="${hx}" cy="${hy}" rx="26" ry="82" transform="rotate(${rot} ${hx} ${hy})" fill="${shade(c.malva, -0.62)}"/>`)
        a.add(`<g transform="rotate(${rot} ${hx} ${hy})">`)
        a.beads(range(30).map((i) => [hx + 28 * Math.cos((i / 30) * 6.283), hy + 84 * Math.sin((i / 30) * 6.283)]), shade(c.malva, 0.1), 24)
        a.add('</g>')
      }, { shadow: 1.2 })
    }
    mitt(320, 590, -8, 1); mitt(690, 620, 9, -1)
  }),
  hoja: draw('#ebe4d3', (a) => {
    a.group(() => { a.cord([[560, 985], [500, 900], [470, 800]], shade(c.bosque, 0.1), 24); leaf(a, 430, 560, 640, -14, c.bosque) })
    a.group(() => { a.cord([[805, 985], [770, 930], [750, 890]], shade(c.salvia, 0.1), 18); leaf(a, 720, 730, 380, 16, c.salvia) })
  }),
  'bolsa-malla': draw('#dfe3d8', (a) => {
    const col = c.crema
    a.group(() => {
      // Dentro: fruta
      for (const [x, y, r, k] of [[400, 840, 92, '#d98f3f'], [590, 860, 98, '#b7503f'], [500, 740, 90, '#d9b04a'], [350, 700, 74, '#9db06a'], [650, 715, 80, '#d98f3f']]) { a.add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`); a.light(`<circle cx="${x}" cy="${y}" r="${r}"`, 0.34) }
    })
    a.group(() => {
      const at = (r, k) => { const t = r / 11; const half = 225 + 70 * Math.sin(Math.min(t * 1.05, 1) * 2.6) - (t > 0.75 ? (t - 0.75) * 420 : 0); return [500 + ((k - 5 + (r % 2) / 2 - 0.25) / 5) * half, 520 + t * 450] }
      for (const r of range(11)) for (const k of range(11)) {
        const [x0, y0] = at(r, k)
        for (const d of r % 2 ? [0, 1] : [-1, 0]) {
          const [x1, y1] = at(r + 1, k + d)
          if (k + d < 0 || k + d > 10) continue
          const path = `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${((x0 + x1) / 2 + (x1 > x0 ? 6 : -6)).toFixed(1)} ${((y0 + y1) / 2 - 5).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
          a.add(`<path d="${path}" fill="none" stroke="${shade(col, -0.45)}" stroke-width="15" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${shade(col, -0.2)}" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`)
        }
      }
      a.revolve(500, tube(962, 985, 190, 160, 2, col), { sw: 26, tilt: 0.06 })
      a.revolve(500, tube(480, 520, 236, 238, 3, col), { sw: 25, tilt: 0.08, front: true })
    }, { shadow: 1.2 })
    a.group(() => { a.cord([[320, 490], [330, 260], [500, 175], [670, 260], [680, 490]], col, 28); a.cord([[345, 490], [355, 285], [500, 205], [645, 285], [655, 490]], shade(col, -0.1), 24) })
  }),
  estuche: draw('#e7ddcc', (a) => {
    hook(a, 250, 215, -32, '#c9ccd0', c.teja, 400); hook(a, 420, 165, -12, '#d9b98c', c.bosque, 400); hook(a, 600, 170, 10, '#c9ccd0', c.mostaza, 400)
    a.group(() => a.fabric(rect(500, 735, 700, 380, 30), (i) => [c.mostaza, c.crema, c.teja][Math.floor(i / 5) % 3], { w: 26, h: 24 }), { shadow: 1.6 })
    a.add(`<g><rect x="170" y="552" width="660" height="30" rx="15" fill="${c.cacao}"/><path d="M185 567H815" stroke="#e6cf9c" stroke-width="12" stroke-dasharray="6 5"/><path d="M800 560h26l6 56a16 16 0 0 1-38 0Z" fill="#d7b878" stroke="#a98745" stroke-width="3"/></g>`)
  }),
  alfombra: draw('#d9c7ae', (a) => {
    a.group(() => a.disc(500, 600, range(8).map((i) => ({ n: 12 * (i + 1), h: 49, c: [c.crema, c.crema, c.salvia, c.crema, c.crema, c.bosque, c.salvia, c.crema][i], kind: 'post' })).concat({ n: 110, h: 22, c: c.bosque }), { hole: 8 }), { shadow: 1.2 })
  }),
  'funda-tarro': draw('#e6dfd4', (a) => {
    a.group(() => {
      for (const [x, y, rot, l] of [[380, 330, -22, 250], [500, 260, 2, 280], [620, 330, 24, 250]]) leaf(a, x, y, l, rot, c.salvia)
    })
    a.add('<g><path d="M300 470H700V520H690C720 545 725 560 725 600V930Q725 980 675 980H325Q275 980 275 930V600C275 560 280 545 310 520H300Z" fill="#cfdcd9" opacity=".75" stroke="#f7fbfa" stroke-width="6"/><rect x="296" y="455" width="408" height="44" rx="18" fill="#e3ecea" stroke="#fff" stroke-width="5" opacity=".9"/></g>')
    a.group(() => {
      for (const [k, y] of [620, 715, 810, 905].entries()) {
        // Calados entre vuelta y vuelta
        if (k < 3) for (const i of range(15)) { const t = ((i - 7) / 7.2) * 1.45; a.stitch('post', shade(c.crema, -Math.abs(t) * 0.16), 500 + 222 * Math.sin(t), y + 52 + 14 * Math.cos(t), 24 * Math.max(Math.cos(t), 0.3), 70) }
        a.revolve(500, tube(y, y + 14, 226, 226, 2, c.crema), { sw: 27, tilt: 0.06, front: true })
      }
      a.revolve(500, tube(930, 960, 226, 216, 3, c.crema), { sw: 27, tilt: 0.06, front: true })
    }, { shadow: 1 })
    a.group(() => { a.cord([[278, 625], [400, 642], [500, 645], [600, 642], [722, 625]], c.teja, 20); a.cord([[500, 645], [420, 600], [405, 670], [500, 645], [595, 670], [580, 600], [500, 645]], c.teja, 18); a.cord([[500, 645], [470, 710], [455, 760]], c.teja, 18); a.cord([[500, 645], [530, 705], [550, 755]], c.teja, 18) })
  }, { table: 840 }),
  chal: draw('#ded6dc', (a) => {
    const tri = [[60, 360], [940, 360], [500, 900]]
    a.defs.set('chal', '<clipPath id="chal"><path d="M60 358H940L500 915Z"/></clipPath>')
    a.group(() => {
      const rows = 9
      a.add('<g clip-path="url(#chal)">')
      for (const r of range(rows)) {
        const t = (r + 0.5) / rows
        const col = [c.malva, c.malva, c.rosa, c.crema, c.malva, c.malva, c.rosa, c.crema, c.malva][r]
        // Cada fila es una V paralela a los lados que forman la punta
        const n = r + 1
        for (const side of [-1, 1]) for (const g of range(n + 1)) {
          const u = (g + 0.35) / (n + 0.7)
          const x = 500 + side * u * 430 * t
          const y = 360 + (1 - u) * 530 * t
          const ang = side * 141
          for (const s of [-1, 1, 0]) {
            const b = ((ang + s * 14) * Math.PI) / 180
            const rr = (ang * Math.PI) / 180
            a.stitch('post', col, x + s * 15 * Math.cos(rr), y + s * 15 * Math.sin(rr), 19, 50, (b * 180) / Math.PI)
          }
        }
      }
      a.add('</g>')
      a.beads([tri[0], tri[1]], c.crema, 24, false)
      a.beads([tri[0], [500, 915], tri[1]], c.crema, 22, false)
    }, { shadow: 1.2 })
    a.group(() => { tassel(a, 500, 915, 150, c.crema, 90); tassel(a, 62, 365, 130, c.crema, 70); tassel(a, 938, 365, 130, c.crema, 70) })
  }),
}
