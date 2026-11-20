import type { Post } from '../data/demo'
import type { Tags } from '../features/posts/FilterBlock'

const STOPWORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'con', 'y', 'a', 'en', 'un', 'una', 'para', 'por', 'mi'])

/** Minúsculas, sin tildes y con "tres colores" ≈ "tricolor" */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/(3|tres)\s+colores/g, 'tricolor')

const tokenize = (text: string) =>
  normalize(text)
    .split(/[^a-z0-9ñ.]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))

/** Acepta singular/plural: "bolsos" encuentra "bolso" y al revés */
const matchesToken = (haystack: string, token: string) =>
  haystack.includes(token) || (token.endsWith('s') && haystack.includes(token.slice(0, -1)))

/**
 * Busca publicaciones: deben aparecer todas las palabras de la búsqueda
 * (en el título, la descripción, las etiquetas o el usuario) y cumplir los filtros elegidos.
 * Las que coinciden en el título salen primero.
 */
export function searchPosts(posts: Post[], query: string, tags: Tags): Post[] {
  const tokens = tokenize(query)

  return posts
    .filter((p) => (Object.keys(tags) as (keyof Tags)[]).every((k) => !tags[k] || p[k] === tags[k]))
    .map((p) => {
      const title = normalize(`${p.title} ${p.name}`)
      const all = normalize([p.title, p.name, p.description, p.level, p.material, p.thickness, p.needle, p.author.username].join(' '))
      if (!tokens.every((t) => matchesToken(all, t))) return null
      const score = tokens.filter((t) => matchesToken(title, t)).length
      return { p, score }
    })
    .filter((r): r is { p: Post; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p)
}
