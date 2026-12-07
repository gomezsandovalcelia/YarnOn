/** Límites del patrón escrito de una publicación. El total evita que /api/state crezca demasiado. */
export const patternLimits = { materials: 40, material: 200, size: 120, sections: 12, title: 80, steps: 150, step: 600, total: 20000 }

/** Caracteres de todo el patrón */
export const patternLength = ({ size, materials, sections }) =>
  [size, ...materials, ...sections.flatMap(s => [s.title, ...s.steps])].reduce((sum, text) => sum + text.length, 0)
