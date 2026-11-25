/** Contenido de la guía «Cómo leer patrones». Abreviaturas en español y en inglés (EE. UU. y Reino Unido). */

/** Dibujo de cada punto (features/patterns/symbols.tsx) */
export type SymbolName =
  | 'ring' | 'ch' | 'slst' | 'sc' | 'hdc' | 'dc' | 'tr' | 'dtr'
  | 'inc' | 'sc2tog' | 'dc2tog' | 'dc3tog'
  | 'shell' | 'cluster' | 'puff' | 'popcorn' | 'picot' | 'post' | 'loop'

export type Stitch = {
  symbol: SymbolName
  name: string
  abbr: string
  /** Otros nombres con los que aparece en patrones en español */
  aliases?: string[]
  us: string
  uk: string
  /** Cadenetas para subir al empezar una fila */
  turning?: number
  steps: string[]
  note?: string
}

export type StitchGroup = { title: string; intro: string; stitches: Stitch[] }

export const stitchGroups: StitchGroup[] = [
  {
    title: 'Puntos básicos',
    intro: 'Truco: cuenta las rayitas que cruzan el palo. Sin raya, punto medio; con una, alto; con dos, alto doble; con tres, alto triple.',
    stitches: [
      {
        symbol: 'ch', name: 'Cadeneta', abbr: 'cad', aliases: ['cadena', 'cd'], us: 'ch', uk: 'ch',
        steps: ['Haz un nudo corredizo y ponlo en la aguja.', 'Echa hebra.', 'Saca la hebra por el bucle de la aguja. Ya tienes una cadeneta.', 'Repite hasta tener las que pida el patrón.'],
        note: 'El bucle que está en la aguja no se cuenta.',
      },
      {
        symbol: 'slst', name: 'Punto raso', abbr: 'pr', aliases: ['punto enano', 'pe', 'punto deslizado', 'pd'], us: 'sl st', uk: 'ss',
        steps: ['Mete la aguja en el punto.', 'Echa hebra.', 'Sácala de una vez por el punto y por el bucle de la aguja.'],
        note: 'Sirve para cerrar vueltas o avanzar sin dar altura.',
      },
      {
        symbol: 'sc', name: 'Punto bajo', abbr: 'pb', aliases: ['medio punto', 'mp'], us: 'sc', uk: 'dc', turning: 1,
        steps: ['Mete la aguja en el punto.', 'Echa hebra y saca un bucle: quedan 2 en la aguja.', 'Echa hebra y sácala por los 2 bucles.'],
        note: 'También se dibuja como una cruz (+).',
      },
      {
        symbol: 'hdc', name: 'Punto medio', abbr: 'pm', aliases: ['medio punto alto', 'mpa', 'media vareta', 'mv'], us: 'hdc', uk: 'htr', turning: 2,
        steps: ['Echa hebra.', 'Mete la aguja en el punto.', 'Echa hebra y saca un bucle: quedan 3 en la aguja.', 'Echa hebra y sácala por los 3 bucles.'],
      },
      {
        symbol: 'dc', name: 'Punto alto', abbr: 'pa', aliases: ['vareta', 'v'], us: 'dc', uk: 'tr', turning: 3,
        steps: ['Echa hebra.', 'Mete la aguja en el punto.', 'Echa hebra y saca un bucle: quedan 3 en la aguja.', 'Echa hebra y sácala por 2 bucles: quedan 2.', 'Echa hebra y sácala por los 2 últimos.'],
      },
      {
        symbol: 'tr', name: 'Punto alto doble', abbr: 'pad', aliases: ['vareta doble', 'vd'], us: 'tr', uk: 'dtr', turning: 4,
        steps: ['Echa hebra 2 veces.', 'Mete la aguja en el punto.', 'Echa hebra y saca un bucle: quedan 4 en la aguja.', 'Echa hebra y sácala por 2 bucles. Hazlo 3 veces en total.'],
      },
      {
        symbol: 'dtr', name: 'Punto alto triple', abbr: 'pat', aliases: ['vareta triple', 'vt'], us: 'dtr', uk: 'trtr', turning: 5,
        steps: ['Echa hebra 3 veces.', 'Mete la aguja en el punto.', 'Echa hebra y saca un bucle: quedan 5 en la aguja.', 'Echa hebra y sácala por 2 bucles. Hazlo 4 veces en total.'],
      },
      {
        symbol: 'ring', name: 'Anillo mágico', abbr: 'AM', aliases: ['anillo ajustable', 'círculo mágico'], us: 'MR', uk: 'MR',
        steps: ['Forma un aro con el hilo dejando un cabo largo.', 'Mete la aguja en el aro, saca un bucle y haz 1 cadeneta para sujetarlo.', 'Teje la primera vuelta dentro del aro, sobre los dos hilos.', 'Tira del cabo para cerrar el agujero.'],
        note: 'Es el comienzo habitual de las piezas en círculo, como los amigurumis.',
      },
    ],
  },
  {
    title: 'Aumentos y disminuciones',
    intro: 'Si los palos salen del mismo sitio, se aumenta. Si terminan juntos arriba, se disminuye. En los de punto bajo, la rayita de cada brazo es la ✕ del punto: no la cuentes como un punto alto.',
    stitches: [
      {
        symbol: 'inc', name: 'Aumento de punto bajo', abbr: 'aum', us: 'inc', uk: 'inc',
        steps: ['Teje 1 punto bajo.', 'Teje otro punto bajo en el mismo sitio.'],
        note: 'Donde había 1 punto ahora hay 2.',
      },
      {
        symbol: 'sc2tog', name: '2 puntos bajos juntos', abbr: 'dism', aliases: ['disminución', '2pbj', 'pb2j'], us: 'sc2tog', uk: 'dc2tog',
        steps: ['Mete la aguja en el punto, echa hebra y saca un bucle.', 'Haz lo mismo en el punto siguiente: quedan 3 bucles.', 'Echa hebra y sácala por los 3.'],
        note: 'Donde había 2 puntos ahora hay 1.',
      },
      {
        symbol: 'dc2tog', name: '2 puntos altos juntos', abbr: '2paj', aliases: ['pa2j', 'disminución'], us: 'dc2tog', uk: 'tr2tog',
        steps: ['Teje 1 punto alto sin la última pasada: quedan 2 bucles.', 'Haz lo mismo en el punto siguiente: quedan 3.', 'Echa hebra y sácala por los 3.'],
      },
      {
        symbol: 'dc3tog', name: '3 puntos altos juntos', abbr: '3paj', aliases: ['pa3j', 'disminución'], us: 'dc3tog', uk: 'tr3tog',
        steps: ['Teje 3 puntos altos, uno en cada punto, sin la última pasada: quedan 4 bucles.', 'Echa hebra y sácala por los 4.'],
      },
    ],
  },
  {
    title: 'Puntos de fantasía',
    intro: 'Aquí los nombres y las abreviaturas cambian mucho de un patrón a otro: guíate por el dibujo y por la leyenda.',
    stitches: [
      {
        symbol: 'shell', name: 'Abanico de 5 puntos altos', abbr: 'aban', aliases: ['concha'], us: 'shell', uk: 'shell',
        steps: ['Teje 5 puntos altos en el mismo punto.', 'Salta los puntos que indique el patrón para que quede plano.'],
      },
      {
        symbol: 'cluster', name: 'Racimo de 3 puntos altos', abbr: 'rac', aliases: ['mota', 'grupo', 'bobble', 'piña'], us: 'cl', uk: 'cl',
        steps: ['Teje 3 puntos altos en el mismo punto, sin la última pasada: quedan 4 bucles.', 'Echa hebra y sácala por los 4.'],
      },
      {
        symbol: 'puff', name: 'Punto puff', abbr: 'puff', aliases: ['punto inflado'], us: 'puff', uk: 'puff',
        steps: ['Echa hebra, mete la aguja y saca un bucle largo.', 'Repite 2 veces más en el mismo punto: quedan 7 bucles.', 'Echa hebra y sácala por los 7.'],
        note: 'El número de bucles cambia según el patrón.',
      },
      {
        symbol: 'popcorn', name: 'Punto palomita', abbr: 'palom', aliases: ['piña', 'popcorn'], us: 'pc', uk: 'pc',
        steps: ['Teje 5 puntos altos en el mismo punto.', 'Suelta el último bucle de la aguja.', 'Mete la aguja por arriba del primer punto alto y recoge el bucle suelto.', 'Pásalo por el punto y ciérralo con 1 cadeneta.'],
      },
      {
        symbol: 'picot', name: 'Picot', abbr: 'pic', aliases: ['piquito'], us: 'picot', uk: 'picot',
        steps: ['Teje 3 cadenetas.', 'Haz 1 punto raso en la primera de las 3.'],
        note: 'Muy habitual en bordes.',
      },
      {
        symbol: 'post', name: 'Punto alto en relieve', abbr: 'par', aliases: ['relieve por delante', 'relieve por detrás'], us: 'FPdc / BPdc', uk: 'FPtr / BPtr',
        steps: ['Echa hebra.', 'En vez de meter la aguja arriba, rodea con ella el palo del punto: por delante (FP) o por detrás (BP).', 'Termina como un punto alto normal.'],
        note: 'El gancho de abajo indica que se rodea el palo. La leyenda dice cuál es por delante y cuál por detrás.',
      },
      {
        symbol: 'loop', name: 'Solo en una hebra', abbr: 'hd / ht', aliases: ['hebra delantera', 'hebra trasera'], us: 'FLO / BLO', uk: 'FLO / BLO',
        steps: ['Mira la parte de arriba del punto: forma una V con dos hebras.', 'Mete la aguja solo en la de delante (FLO) o solo en la de detrás (BLO).', 'Teje el punto que toque.'],
        note: 'Se dibuja con un arco bajo el punto. La leyenda dice cuál es cada uno.',
      },
    ],
  },
]

export type Abbreviation = { abbr: string; en: string; meaning: string }

export const abbreviations: Abbreviation[] = [
  { abbr: 'p', en: 'st', meaning: 'Punto' },
  { abbr: 'f', en: 'row', meaning: 'Fila: se teje de lado a lado y se gira' },
  { abbr: 'v', en: 'rnd', meaning: 'Vuelta: se teje en círculo' },
  { abbr: 'sig', en: 'next', meaning: 'Siguiente' },
  { abbr: 'salt', en: 'sk', meaning: 'Saltar un punto sin tejerlo' },
  { abbr: 'esp', en: 'sp', meaning: 'Espacio: el hueco entre puntos o bajo unas cadenetas' },
  { abbr: 'rep', en: 'rep', meaning: 'Repetir' },
  { abbr: 'jtos', en: 'tog', meaning: 'Juntos' },
  { abbr: 'heb', en: 'yo', meaning: 'Echar hebra. En patrones británicos, yrh' },
  { abbr: 'LD', en: 'RS', meaning: 'Lado derecho: el que se ve' },
  { abbr: 'LR', en: 'WS', meaning: 'Lado revés' },
]
