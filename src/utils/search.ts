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

const tokenize = (text: string) => {
  const words = normalize(text)
    .split(/[^a-z0-9ñ.]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, '')) // el punto solo cuenta entre cifras: "3.5"
    .filter(Boolean)
  const useful = words.filter((t) => t.length > 1 && !STOPWORDS.has(t))
  // Solo palabras vacías ("con"): se buscan tal cual
  return useful.length > 0 ? useful : words
}

/** Acepta singular/plural: "bolsos" encuentra "bolso", "flores" encuentra "flor" y al revés */
const matchesToken = (haystack: string, token: string) =>
  haystack.includes(token) ||
  (token.endsWith('s') && haystack.includes(token.slice(0, -1))) ||
  (token.length > 4 && token.endsWith('es') && haystack.includes(token.slice(0, -2)))

/**
 * Busca publicaciones: deben aparecer todas las palabras de la búsqueda
 * (en el título, la descripción, las etiquetas o el usuario) y cumplir los filtros elegidos.
 * Las que coinciden en el título salen primero.
 */
export function searchPosts(posts: Post[], query: string, tags: Tags): Post[] {
  const tokens = tokenize(query)
  // Solo signos o emojis: no hay nada que buscar
  if (query.trim() && tokens.length === 0) return []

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

/** Cada palabra buscada debe ser el principio de alguna palabra de los textos: "dc" encuentra "dc2tog", pero no "hdc" */
export function matchesPrefixes(texts: string[], query: string): boolean {
  const split = (text: string) => normalize(text).split(/[^a-z0-9]+/).filter(Boolean)
  const words = texts.flatMap(split)
  return split(query).every((t) => words.some((w) => w.startsWith(t)))
}

const tagKeys = ['level', 'material', 'thickness', 'needle'] as const

/** Otros proyectos para seguir mirando: primero los que comparten más etiquetas. */
export function relatedPosts(posts: Post[], post: Post, limit = 18): Post[] {
  const shared = (other: Post) => tagKeys.filter((k) => post[k] && post[k] === other[k]).length
  return posts
    .filter((p) => p.id !== post.id)
    .sort((a, b) => shared(b) - shared(a)) // orden estable: a igualdad, el del feed
    .slice(0, limit)
}
